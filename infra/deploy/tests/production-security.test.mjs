import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('production data plane requires verified TLS and restricted Redis ACLs', async () => {
    const data = await readFile(
        'infra/deploy/compose/production-data.compose.yaml',
        'utf8',
    );
    const apps = await readFile(
        'infra/deploy/compose/apps.production.compose.yaml',
        'utf8',
    );

    assert.match(data, /ssl=on/);
    assert.match(data, /--port[\s\S]*'0'/);
    assert.match(data, /--tls-port/);
    assert.match(data, /--aclfile/);
    assert.doesNotMatch(data, /--requirepass/);
    assert.match(apps, /NODE_EXTRA_CA_CERTS/);
});

test('web and admin cannot reach the data network and readiness is private', async () => {
    const apps = await readFile(
        'infra/deploy/compose/apps.compose.yaml',
        'utf8',
    );
    const edgeCompose = await readFile(
        'infra/deploy/compose/edge.compose.yaml',
        'utf8',
    );
    const edgeEntrypoint = await readFile(
        'infra/nginx/edge-entrypoint.sh',
        'utf8',
    );
    const nginx = await readFile('infra/nginx/nginx.conf', 'utf8');
    assert.match(nginx, /client_max_body_size 2250k;/);
    assert.match(
        nginx,
        /limit_req_zone \$binary_remote_addr zone=dictionary_import_requests:10m rate=30r\/m;/,
    );

    assert.match(
        nginx,
        /location = \/api\/dictionary-imports\/preview[\s\S]*limit_conn dictionary_import_connections 2;[\s\S]*limit_req zone=dictionary_import_requests burst=5 nodelay;[\s\S]*proxy_pass http:\/\/languon_backend\/dictionary-imports\/preview;/,
    );

    const web = apps.slice(
        apps.indexOf('    web:'),
        apps.indexOf('    admin:'),
    );
    const admin = apps.slice(
        apps.indexOf('    admin:'),
        apps.indexOf('\nnetworks:'),
    );

    assert.doesNotMatch(web, /data:/);
    assert.doesNotMatch(admin, /data:/);
    assert.match(nginx, /location = \/api\/readyz[\s\S]*deny all/);
    assert.match(nginx, /location \^~ \/api\/admin\/[\s\S]*return 404/);
    assert.match(nginx, /listen 8444 ssl;/);
    assert.match(nginx, /auth_basic "Languon administration"/);
    assert.match(nginx, /auth_basic_user_file \/etc\/nginx\/admin\/htpasswd/);
    assert.match(
        edgeCompose,
        /ADMIN_HTPASSWD_PATH[^\n]+:\/run\/secrets\/languon-admin-htpasswd:ro/,
    );

    assert.match(edgeCompose, /\/etc\/nginx\/admin:size=64k/);
    assert.match(edgeEntrypoint, /chown nginx:nginx \/etc\/nginx\/admin/);
    assert.match(edgeEntrypoint, /chmod 0400 \/etc\/nginx\/admin\/htpasswd/);
    assert.match(
        nginx,
        /proxy_set_header Authorization \$http_x_languon_admin_authorization/,
    );

    assert.match(nginx, /proxy_set_header X-Languon-Admin-Authorization ""/);
    assert.match(nginx, /access_log \/dev\/stdout admin_safe/);
    assert.match(
        nginx.slice(nginx.indexOf('listen 8444 ssl;')),
        /error_log \/dev\/stderr crit/,
    );

    assert.match(nginx, /"\$request_method \$uri \$server_protocol"/);
    assert.doesNotMatch(
        nginx.slice(nginx.indexOf('listen 8444 ssl;')),
        /\$request_uri/,
    );

    assert.ok(
        nginx.indexOf('location ^~ /api/admin/') <
            nginx.indexOf('location /api/'),
        'public admin denial must precede the general API proxy',
    );
});

test('admin is a static unprivileged NGINX image with SPA fallback', async () => {
    const dockerfile = await readFile(
        'infra/docker/prod.admin.Dockerfile',
        'utf8',
    );
    const nginx = await readFile('infra/docker/admin.nginx.conf', 'utf8');
    assert.match(dockerfile, /FROM nginx:[^\s]+@sha256:/);
    assert.match(dockerfile, /USER nginx/);
    assert.match(nginx, /try_files \$uri \$uri\/ \/index\.html/);
    assert.match(nginx, /max-age=31536000, immutable/);
    assert.match(nginx, /location = \/healthz[\s\S]*no-store/);
    for (const header of [
        'Content-Security-Policy',
        'Referrer-Policy',
        'X-Content-Type-Options',
        'X-Frame-Options',
    ]) {
        assert.match(nginx, new RegExp(`add_header ${header}`));
    }
});

test('dictionary worker reuses the backend image without HTTP or auth/cache authority', async () => {
    const apps = await readFile(
        'infra/deploy/compose/apps.compose.yaml',
        'utf8',
    );
    const worker = apps.slice(
        apps.indexOf('    dictionary-worker:'),
        apps.indexOf('    account-purge-worker:'),
    );

    assert.match(worker, /image: \$\{BACKEND_IMAGE/);
    assert.match(worker, /dictionary-worker-command\.js/);
    assert.match(worker, /DICTIONARY_WORKER_DATABASE_URL/);
    assert.doesNotMatch(worker, /^\s+DATABASE_URL:/m);
    assert.doesNotMatch(worker, /AUTH_|REDIS_URL|BACKEND_PORT|edge:/);
    assert.match(worker, /DICTIONARY_JOB_API_ENQUEUED_FORMATS/);
    assert.match(worker, /DICTIONARY_GENERATION_PROVIDER_MODE/);
    assert.doesNotMatch(
        worker,
        /DICTIONARY_GENERATION_MODEL_API_KEY|DICTIONARY_GENERATION_MODEL_BASE_URL/,
    );

    assert.match(worker, /DEEPSEEK_API_KEY/);
    assert.match(worker, /KIE_API_KEY/);
    const backend = apps.slice(
        apps.indexOf('    backend:'),
        apps.indexOf('    dictionary-worker:'),
    );

    assert.match(backend, /DICTIONARY_HMAC_SECRET/);
    // Shared speech worker composition uses the dictionary HMAC for identity/
    // encrypted artifacts; this is distinct from HTTP auth or cache authority.
    assert.match(
        worker,
        /^\s+DICTIONARY_HMAC_SECRET: \$\{DICTIONARY_HMAC_SECRET:\?required\}/m,
    );

    const workerComposition = await readFile(
        'apps/backend/src/infrastructure/worker/dictionary-worker-command.ts',
        'utf8',
    );

    assert.match(workerComposition, /createSpeechInfrastructure\(\{/);
    assert.match(
        workerComposition,
        /dictionaryHmacSecret:\s*environment\.dictionaryHmacSecret/,
    );

    assert.doesNotMatch(
        workerComposition,
        /process\.env\.DICTIONARY_HMAC_SECRET/,
    );

    assert.doesNotMatch(backend, /DICTIONARY_GENERATION_MODEL_API_KEY/);
    assert.doesNotMatch(backend, /^\s+DEEPSEEK_API_KEY:/m);
    assert.doesNotMatch(backend, /^\s+KIE_API_KEY:/m);
    for (const safeSetting of [
        'DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED',
        'DICTIONARY_AI_KIE_CREDENTIAL_CONFIGURED',
        'DICTIONARY_AI_MANAGED_ROUTING_ENABLED',
        'DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED',
    ]) {
        assert.match(backend, new RegExp(`^\\s+${safeSetting}:`, 'm'));
        assert.doesNotMatch(worker, new RegExp(`^\\s+${safeSetting}:`, 'm'));
    }

    for (const policy of [
        'DICTIONARY_GENERATION_MAX_INPUT_TOKENS',
        'DICTIONARY_GENERATION_MAX_OUTPUT_TOKENS',
        'DICTIONARY_GENERATION_INPUT_COST_MICROS_PER_MILLION_TOKENS',
        'DICTIONARY_GENERATION_OUTPUT_COST_MICROS_PER_MILLION_TOKENS',
        'DICTIONARY_GENERATION_MAX_COST_MICROS_PER_ATTEMPT',
    ]) {
        const mapping = `${policy}: ` + '${' + `${policy}:-}`;
        assert.equal(backend.includes(mapping), true);
        assert.equal(worker.includes(mapping), true);
    }
});

test('account purge worker has isolated database and version-delete credentials', async () => {
    const apps = await readFile(
        'infra/deploy/compose/apps.compose.yaml',
        'utf8',
    );
    const worker = apps.slice(
        apps.indexOf('    account-purge-worker:'),
        apps.indexOf('    web:'),
    );

    assert.match(worker, /account-purge-command\.js/);
    assert.match(worker, /ACCOUNT_PURGE_DATABASE_URL/);
    assert.match(worker, /ACCOUNT_PURGE_STORAGE_ACCESS_KEY_ID/);
    assert.doesNotMatch(worker, /^\s+DATABASE_URL:/m);
    assert.doesNotMatch(
        worker,
        /AUTH_|REDIS_URL|DICTIONARY_GENERATION_MODEL_API_KEY|edge:/,
    );

    const role = await readFile(
        'infra/deploy/sql/account-purge-worker-role.sql',
        'utf8',
    );

    assert.match(role, /REVOKE ALL PRIVILEGES ON ALL TABLES/);
    assert.match(
        role,
        /GRANT SELECT, DELETE ON TABLE dictionary_generation_jobs/,
    );

    assert.doesNotMatch(role, /GRANT ALL|GRANT INSERT ON/);
    assert.match(
        role,
        /GRANT EXECUTE ON FUNCTION[^;]*languon_finalize_speech_accounting_for_purge\(uuid,text,integer\)[^;]*languon_purge_private_knowledge_speech\(uuid,text,integer\)/,
    );

    assert.doesNotMatch(role, /GRANT[^;]*UPDATE[^;]*ON TABLE speech_jobs/);
    const privateSpeechPurge = await readFile(
        'apps/backend/src/modules/speech/infrastructure/knowledge-speech-purge.sql',
        'utf8',
    );

    assert.match(
        privateSpeechPurge,
        /PERFORM public\.languon_assert_accounting_purge_claim\(owner_value,worker_value,fence_value\)/,
    );

    assert.match(
        privateSpeechPurge,
        /REVOKE ALL ON FUNCTION languon_purge_private_knowledge_speech\(uuid,text,integer\) FROM PUBLIC/,
    );

    assert.doesNotMatch(role, /GRANT[^;]*ON TABLE speech_recordings/);
    assert.doesNotMatch(role, /GRANT[^;]*ON TABLE model_price_revisions/);
});

test('paid speech authority belongs only to the dictionary worker and retained storage uses per-role credentials', async () => {
    const apps = await readFile(
        'infra/deploy/compose/apps.compose.yaml',
        'utf8',
    );
    const shared = apps.slice(
        apps.indexOf('x-audio-environment:'),
        apps.indexOf('x-app-defaults:'),
    );
    const api = apps.slice(
        apps.indexOf('    backend:'),
        apps.indexOf('    dictionary-worker:'),
    );
    const worker = apps.slice(
        apps.indexOf('    dictionary-worker:'),
        apps.indexOf('    account-purge-worker:'),
    );
    const purge = apps.slice(
        apps.indexOf('    account-purge-worker:'),
        apps.indexOf('    web:'),
    );

    for (const restricted of [shared, api, purge]) {
        assert.doesNotMatch(
            restricted,
            /DICTIONARY_AUDIO_KIE_API_KEY|DICTIONARY_AUDIO_RETAINED_KIE_CONFIGURATIONS|DICTIONARY_AUDIO_DOWNLOAD_HOSTS/,
        );
    }

    for (const name of [
        'DICTIONARY_AUDIO_KIE_API_KEY',
        'DICTIONARY_AUDIO_RETAINED_KIE_CONFIGURATIONS',
        'DICTIONARY_AUDIO_DOWNLOAD_HOSTS',
    ]) {
        assert.match(worker, new RegExp(`${name}:`));
    }

    assert.match(api, /DICTIONARY_AUDIO_RETAINED_S3_API_CONFIGURATIONS/);
    assert.doesNotMatch(
        api,
        /DICTIONARY_AUDIO_RETAINED_S3_WORKER_CONFIGURATIONS|ACCOUNT_PURGE_AUDIO_RETAINED_S3_CONFIGURATIONS/,
    );

    assert.match(worker, /DICTIONARY_AUDIO_RETAINED_S3_WORKER_CONFIGURATIONS/);
    assert.doesNotMatch(purge, /ACCOUNT_PURGE_AUDIO_|DICTIONARY_AUDIO_/);
    assert.doesNotMatch(
        purge,
        /DICTIONARY_AUDIO_RETAINED_S3_WORKER_CONFIGURATIONS|DICTIONARY_AUDIO_RETAINED_S3_API_CONFIGURATIONS/,
    );
});
