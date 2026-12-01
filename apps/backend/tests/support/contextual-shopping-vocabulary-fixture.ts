import type { LearningContentTask } from '../../src/modules/conversations/application/learning-content-contract';

const shoppingVocabulary = [
    ['shop', 'магазин'],
    ['store', 'магазин'],
    ['customer', 'покупатель'],
    ['cashier', 'кассир'],
    ['checkout', 'касса'],
    ['basket', 'корзина'],
    ['cart', 'тележка'],
    ['aisle', 'проход'],
    ['shelf', 'полка'],
    ['price', 'цена'],
    ['discount', 'скидка'],
    ['sale', 'распродажа'],
    ['offer', 'предложение'],
    ['coupon', 'купон'],
    ['receipt', 'чек'],
    ['refund', 'возврат денег'],
    ['return', 'возврат товара'],
    ['exchange', 'обмен'],
    ['payment', 'оплата'],
    ['cash', 'наличные'],
    ['card', 'карта'],
    ['change', 'сдача'],
    ['total', 'итоговая сумма'],
    ['tax', 'налог'],
    ['bag', 'пакет'],
    ['package', 'упаковка'],
    ['brand', 'бренд'],
    ['size', 'размер'],
    ['colour', 'цвет'],
    ['quality', 'качество'],
    ['product', 'товар'],
    ['item', 'предмет'],
    ['stock', 'запас'],
    ['delivery', 'доставка'],
    ['order', 'заказ'],
    ['purchase', 'покупка'],
    ['buy', 'покупать'],
    ['sell', 'продавать'],
    ['pay', 'платить'],
    ['cost', 'стоить'],
    ['cheap', 'дешёвый'],
    ['expensive', 'дорогой'],
    ['affordable', 'доступный по цене'],
    ['available', 'доступный'],
    ['sold out', 'распродано'],
    ['fitting room', 'примерочная'],
    ['opening hours', 'часы работы'],
    ['shopping list', 'список покупок'],
    ['bargain', 'выгодная покупка'],
    ['warranty', 'гарантия'],
    ['department store', 'универмаг'],
    ['supermarket', 'супермаркет'],
    ['boutique', 'бутик'],
    ['market stall', 'рыночный прилавок'],
    ['window display', 'витрина'],
    ['sales assistant', 'продавец-консультант'],
    ['manager', 'управляющий'],
    ['queue', 'очередь'],
    ['counter', 'прилавок'],
    ['cash register', 'кассовый аппарат'],
    ['barcode', 'штрихкод'],
    ['price tag', 'ценник'],
    ['label', 'этикетка'],
    ['cashback', 'кэшбэк'],
    ['loyalty card', 'карта лояльности'],
    ['membership', 'членство'],
    ['gift card', 'подарочная карта'],
    ['voucher', 'ваучер'],
    ['clearance', 'распродажа остатков'],
    ['special offer', 'специальное предложение'],
    ['bulk purchase', 'оптовая покупка'],
    ['unit price', 'цена за единицу'],
    ['deposit', 'задаток'],
    ['instalment', 'платёж в рассрочку'],
    ['balance', 'остаток'],
    ['contactless payment', 'бесконтактная оплата'],
    ['bank transfer', 'банковский перевод'],
    ['bill', 'счёт'],
    ['invoice', 'счёт-фактура'],
    ['gift wrap', 'подарочная упаковка'],
    ['parcel', 'посылка'],
    ['pickup point', 'пункт выдачи'],
    ['shipping fee', 'стоимость доставки'],
    ['tracking number', 'номер отслеживания'],
    ['home delivery', 'доставка на дом'],
    ['next-day delivery', 'доставка на следующий день'],
    ['order confirmation', 'подтверждение заказа'],
    ['return policy', 'правила возврата'],
    ['exchange policy', 'правила обмена'],
    ['return label', 'этикетка для возврата'],
    ['damaged goods', 'повреждённые товары'],
    ['defect', 'дефект'],
    ['complaint', 'жалоба'],
    ['customer service', 'служба поддержки'],
    ['back order', 'заказ с отсроченной поставкой'],
    ['restock', 'пополнять запасы'],
    ['outlet', 'аутлет'],
    ['shop online', 'покупать онлайн'],
    ['compare prices', 'сравнивать цены'],
    ['place an order', 'оформить заказ'],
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
        task.translationLanguage !== 'ru' ||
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
        .map(([term, translation]) => ({
            term,
            translation,
            pronunciation: term,
            definition: `A common shopping expression used to discuss ${term} in a store.`,
            example: `When I go shopping, I ask the assistant about ${term} before buying.`,
            exampleTranslation: `Когда я хожу за покупками, я спрашиваю продавца: «${translation}».`,
        }));
}
