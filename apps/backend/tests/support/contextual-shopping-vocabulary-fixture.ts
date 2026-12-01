import type { LearningContentTask } from '../../src/modules/conversations/application/learning-content-contract';

const shoppingVocabulary = [
    ['shop', 'магазин', 'boutique'],
    ['store', 'магазин', 'magasin'],
    ['customer', 'покупатель', 'client'],
    ['cashier', 'кассир', 'caissier'],
    ['checkout', 'касса', 'caisse'],
    ['basket', 'корзина', 'panier'],
    ['cart', 'тележка', 'chariot'],
    ['aisle', 'проход', 'rayon'],
    ['shelf', 'полка', 'étagère'],
    ['price', 'цена', 'prix'],
    ['discount', 'скидка', 'remise'],
    ['sale', 'распродажа', 'soldes'],
    ['offer', 'предложение', 'offre'],
    ['coupon', 'купон', 'coupon'],
    ['receipt', 'чек', 'ticket de caisse'],
    ['refund', 'возврат денег', 'remboursement'],
    ['return', 'возврат товара', 'retour'],
    ['exchange', 'обмен', 'échange'],
    ['payment', 'оплата', 'paiement'],
    ['cash', 'наличные', 'espèces'],
    ['card', 'карта', 'carte'],
    ['change', 'сдача', 'monnaie'],
    ['total', 'итоговая сумма', 'total'],
    ['tax', 'налог', 'taxe'],
    ['bag', 'пакет', 'sac'],
    ['package', 'упаковка', 'paquet'],
    ['brand', 'бренд', 'marque'],
    ['size', 'размер', 'taille'],
    ['colour', 'цвет', 'couleur'],
    ['quality', 'качество', 'qualité'],
    ['product', 'товар', 'produit'],
    ['item', 'предмет', 'article'],
    ['stock', 'запас', 'stock'],
    ['delivery', 'доставка', 'livraison'],
    ['order', 'заказ', 'commande'],
    ['purchase', 'покупка', 'achat'],
    ['buy', 'покупать', 'acheter'],
    ['sell', 'продавать', 'vendre'],
    ['pay', 'платить', 'payer'],
    ['cost', 'стоить', 'coûter'],
    ['cheap', 'дешёвый', 'bon marché'],
    ['expensive', 'дорогой', 'cher'],
    ['affordable', 'доступный по цене', 'abordable'],
    ['available', 'доступный', 'disponible'],
    ['sold out', 'распродано', 'épuisé'],
    ['fitting room', 'примерочная', 'cabine d’essayage'],
    ['opening hours', 'часы работы', 'horaires d’ouverture'],
    ['shopping list', 'список покупок', 'liste de courses'],
    ['bargain', 'выгодная покупка', 'bonne affaire'],
    ['warranty', 'гарантия', 'garantie'],
    ['department store', 'универмаг', 'grand magasin'],
    ['supermarket', 'супермаркет', 'supermarché'],
    ['boutique', 'бутик', 'petite boutique'],
    ['market stall', 'рыночный прилавок', 'étal'],
    ['window display', 'витрина', 'vitrine'],
    ['sales assistant', 'продавец-консультант', 'vendeur'],
    ['manager', 'управляющий', 'gérant'],
    ['queue', 'очередь', 'file d’attente'],
    ['counter', 'прилавок', 'comptoir'],
    ['cash register', 'кассовый аппарат', 'caisse enregistreuse'],
    ['barcode', 'штрихкод', 'code-barres'],
    ['price tag', 'ценник', 'étiquette de prix'],
    ['label', 'этикетка', 'étiquette'],
    ['cashback', 'кэшбэк', 'remise en argent'],
    ['loyalty card', 'карта лояльности', 'carte de fidélité'],
    ['membership', 'членство', 'adhésion'],
    ['gift card', 'подарочная карта', 'carte cadeau'],
    ['voucher', 'ваучер', 'bon d’achat'],
    ['clearance', 'распродажа остатков', 'liquidation'],
    ['special offer', 'специальное предложение', 'offre spéciale'],
    ['bulk purchase', 'оптовая покупка', 'achat en gros'],
    ['unit price', 'цена за единицу', 'prix unitaire'],
    ['deposit', 'задаток', 'acompte'],
    ['instalment', 'платёж в рассрочку', 'mensualité'],
    ['balance', 'остаток', 'solde'],
    ['contactless payment', 'бесконтактная оплата', 'paiement sans contact'],
    ['bank transfer', 'банковский перевод', 'virement bancaire'],
    ['bill', 'счёт', 'addition'],
    ['invoice', 'счёт-фактура', 'facture'],
    ['gift wrap', 'подарочная упаковка', 'emballage cadeau'],
    ['parcel', 'посылка', 'colis'],
    ['pickup point', 'пункт выдачи', 'point de retrait'],
    ['shipping fee', 'стоимость доставки', 'frais de port'],
    ['tracking number', 'номер отслеживания', 'numéro de suivi'],
    ['home delivery', 'доставка на дом', 'livraison à domicile'],
    [
        'next-day delivery',
        'доставка на следующий день',
        'livraison le lendemain',
    ],
    ['order confirmation', 'подтверждение заказа', 'confirmation de commande'],
    ['return policy', 'правила возврата', 'conditions de retour'],
    ['exchange policy', 'правила обмена', 'conditions d’échange'],
    ['return label', 'этикетка для возврата', 'bordereau de retour'],
    ['damaged goods', 'повреждённые товары', 'marchandises endommagées'],
    ['defect', 'дефект', 'défaut'],
    ['complaint', 'жалоба', 'réclamation'],
    ['customer service', 'служба поддержки', 'service client'],
    ['back order', 'заказ с отсроченной поставкой', 'commande en attente'],
    ['restock', 'пополнять запасы', 'réapprovisionner'],
    ['outlet', 'аутлет', 'magasin d’usine'],
    ['shop online', 'покупать онлайн', 'acheter en ligne'],
    ['compare prices', 'сравнивать цены', 'comparer les prix'],
    ['place an order', 'оформить заказ', 'passer commande'],
] as const;

/** Decode only the host's separate progress frame, never a task instruction. */
export function shoppingVocabularyBatch(
    task: LearningContentTask,
    hostPrompt: string,
) {
    const marker = '\nVocabulary batch progress (host-controlled data): ';
    const start = hostPrompt.indexOf(marker);
    const progress: unknown =
        start < 0
            ? null
            : JSON.parse(
                  hostPrompt.slice(start + marker.length).split('\n')[0]!,
              );
    const part = progress as {
        taskId?: unknown;
        offset?: unknown;
        total?: unknown;
    } | null;
    const offset = part?.offset ?? 0;
    const count = task.count ?? 50;

    if (
        task.id !== 'shopping-vocabulary' ||
        task.language !== 'en' ||
        (task.translationLanguage !== 'ru' &&
            task.translationLanguage !== 'fr') ||
        typeof offset !== 'number' ||
        !Number.isInteger(offset) ||
        offset < 0 ||
        offset + count > shoppingVocabulary.length ||
        (part !== null &&
            (part.taskId !== task.id ||
                typeof part.total !== 'number' ||
                !Number.isInteger(part.total) ||
                part.total > shoppingVocabulary.length ||
                offset + count > part.total))
    ) {
        throw new Error('Shopping fixture requires the exact bounded batch.');
    }

    return shoppingVocabulary
        .slice(offset, offset + count)
        .map(([term, russian, french]) => {
            const translation =
                task.translationLanguage === 'fr' ? french : russian;

            return {
                term,
                translation,
                pronunciation: term,
                definition: `A common shopping expression used to discuss ${term} in a store.`,
                example: `When I go shopping, I ask the assistant about ${term} before buying.`,
                exampleTranslation:
                    task.translationLanguage === 'fr'
                        ? `Quand je fais les courses, je demande au vendeur : « ${translation} ».`
                        : `Когда я хожу за покупками, я спрашиваю продавца: «${translation}».`,
            };
        });
}

export function translatedShoppingEntries(input: {
    translationLanguage: string;
    entries: { row: string; term: string; exampleTranslation?: string }[];
}) {
    if (input.translationLanguage !== 'ru') {
        throw new Error('Shopping translation fixture expects Russian.');
    }

    return {
        entries: Object.fromEntries(
            input.entries.map((entry) => {
                const item = shoppingVocabulary.find(
                    ([term]) => term === entry.term,
                );

                if (!item) {
                    throw new Error(
                        'Unknown source term in shopping translation fixture.',
                    );
                }

                return [
                    entry.row,
                    {
                        translation: item[1],
                        ...(entry.exampleTranslation && {
                            exampleTranslation: `Когда я хожу за покупками, я спрашиваю продавца: «${item[1]}».`,
                        }),
                    },
                ];
            }),
        ),
    };
}
