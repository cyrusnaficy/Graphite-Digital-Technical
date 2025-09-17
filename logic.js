const { getTrafficDelay } = require('./extensions/getTrafficDelay.js')
const { chanceOfRain } = require('./extensions/chanceOfRain.js')

class RidePriceOptimizer {
    
    /*
    Constructor for the RidePriceOptimizer class, initializes values.

    @param priceOptions: Array of price options pre-adjusted for traffic
    @param location: String of the location to adjust traffic for (Ex. Claremont, CA; New York, NY; etc.)
    @param costPerRide: Float of the cost per ride for company (Default: 3.0)
    */
    constructor(priceOptions, location, costPerRide=3.0) {
        this.location = location
        this.priceOptions = priceOptions
        this.costPerRide = costPerRide
    }

    /*
    Adjusts the prices for both traffic and weather based on the location. Sets the priceOptions attribute to the adjusted prices
    based on the traffic delay ratio and rain chance.

    @returns: None
    */
    async adjustPricesForTrafficAndWeather() {
        const [trafficDelay, rainChance] = await Promise.all([
            getTrafficDelay(this.location),
            chanceOfRain(this.location)
        ]);
        
        this.priceOptions = this.priceOptions.map(price => {
            let adjustedPrice = (price * trafficDelay) + ((rainChance * 10) * 0.20);
            return Math.round(adjustedPrice * 100) / 100;
        });
    }

    /*
    Optimizes the prices based on the base demands. Uses a greedy algorithm to find the optimal prices
    of each demand index.

    @param baseDemands: Array of base demands for each period
    @returns: Array of optimal prices for each period
    */
    optimizePrices(baseDemands) {
        let optimalPrices = [];
        let storedSpillover = 0;

        for(let i = 0; i < baseDemands.length; i++) {
            const totalDemand = baseDemands[i] + storedSpillover;

            let bestPrice = this.priceOptions[0];
            let highestProfit = -Infinity;
            let highestProfitSpillover = 0;

            for(let j = 0; j < this.priceOptions.length; j++) {
                let {spillover, demand} = this.calculateDemandAndSpillover(totalDemand, this.priceOptions[j]);

                const profit = (this.priceOptions[j] - this.costPerRide) * demand;

                if(profit > highestProfit) {
                    bestPrice = this.priceOptions[j];
                    highestProfit = profit;
                    highestProfitSpillover = spillover;
                }
            }

            optimalPrices.push(bestPrice);
            storedSpillover = highestProfitSpillover;
        }

        return optimalPrices;
    }

    /*
    Simulates the day based on the base demands and prices. Uses the spillover and demand calculations to
    simulate each period and carry over the spillover to the next period.

    @param baseDemands: Array of base demands for each period
    @param prices: Array of prices for each period
    @returns: Float of the total profit for the day
    */
    simulateDay(baseDemands, prices) {

        if(prices.length !== baseDemands.length) {
            throw new Error('Prices and base demands must have the same length');
        }

        let totalProfit = 0;
        let storedSpillover = 0;

        for(let i = 0; i < baseDemands.length; i++) {

            const totalDemand = baseDemands[i] + storedSpillover;
            const {spillover, demand} = this.calculateDemandAndSpillover(totalDemand, prices[i]);

            const periodProfit = (prices[i] - this.costPerRide) * demand;
            totalProfit += periodProfit;
            storedSpillover = spillover;

        }

        return totalProfit;

    }

    /*
    Calculates the true demand and spillover based on the total demand and price.

    @param totalDemand: Float of the total demand for the period
    @param price: Float of the price for the period
    @returns: Object with the spillover and demand
    */
    calculateDemandAndSpillover(totalDemand, price) {

        let spillover;
        let demand;

        if(price <= 10) {
            spillover = 0;
            demand = totalDemand;
        } else if(price < 30) {
            spillover = .1 * totalDemand;
            demand = totalDemand - spillover;
        } else {
            spillover = .3 * totalDemand;
            demand = totalDemand - spillover;
        }
        
        return {spillover, demand};
    }

    
}

module.exports = RidePriceOptimizer