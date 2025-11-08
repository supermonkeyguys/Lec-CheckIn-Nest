export function generateLotteryResults(): string[] {
    const symbols = ['😀', '😍', '🤣']

    const random = Math.random()

    if (random < 0.05) {
        return ['😀', '😀', '😀']
    } else if (random < 0.10) {
        return ['😍', '😍', '😍']
    } else if (random < 0.15) {
        return ['🤣', '🤣', '🤣']
    } else if (random < 0.30) {
        const sameSymbol = symbols[Math.floor(Math.random() * symbols.length)]
        const diffSymbol = symbols.find(s => s !== sameSymbol) || symbols[0]
        const position = Math.floor(Math.random() * 3)

        const result = [sameSymbol, sameSymbol, diffSymbol]
        result[position] = diffSymbol
        return result
    } else {
        return [
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)]
        ].filter((v, i, arr) => arr.indexOf(v) === i).length === 3
            ? [
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)]
            ]
            : generateLotteryResults()
    }
}
