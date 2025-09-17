const RidePriceOptimizer = require('./logic.js')

async function main() {

    // Initialize the optimizer with the price options and location
    const optimizer = new RidePriceOptimizer(priceOptions=[5, 7, 8, 10, 12, 15, 20, 24, 30, 6, 9, 11, 13, 16, 18, 21, 25, 27, 29, 32], location="Claremont, CA")

    /*
    Six periods:

    1. Early morning (7am-9am)
    2. Morning (9am-11am)
    3. Afternoon (11am-3pm)
    4. Evening (4pm-6pm)
    5. Night (6pm-8pm)
    6. Late night (8pm-7am)
    */
    const baseDemands = [100, 150, 800, 250, 300, 350]

    console.log(`Base demands: ${baseDemands}`)
    console.log(`Price options: ${optimizer.priceOptions}`)
    console.log(`Cost per ride: ${optimizer.costPerRide}`)

    // Adjust the prices for traffic
    await optimizer.adjustPricesForTrafficAndWeather()

    // Optimize the prices which have been adjusted for traffic
    const optimalPrices = optimizer.optimizePrices(baseDemands)
    console.log(`Optimal prices: ${optimalPrices}`)

    // Simulate the day with the optimal prices and log profit
    const testProfit = optimizer.simulateDay(baseDemands, optimalPrices)
    console.log(`Optimal prices ${optimalPrices} -> Profit: ${testProfit.toFixed(2)}`)

}

main()