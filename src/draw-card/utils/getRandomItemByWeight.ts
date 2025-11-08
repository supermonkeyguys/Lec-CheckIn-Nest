import { randomBytes } from "crypto";

interface WeightedItem<T> {
    item: T
    weight: number
}

export function getRandomItemByWeight<T>(items: WeightedItem<T>[]): T {
    if (items.length === 0) {
        throw new Error('Items array is empty');
    }

    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) {
        throw new Error('Total weight must be positive');
    }

    const randomValue = Math.floor(
        parseInt(randomBytes(6).toString('hex'), 16) / Math.pow(2, 48) * totalWeight
    );

    let accumulated = 0;
    for (const { item, weight } of items) {
        accumulated += weight;
        if (randomValue < accumulated) {
            return item;
        }
    }

    return items[items.length - 1].item;
} 