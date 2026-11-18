// Due to many typedefs being declared I wanted to move them to their own file to keep the stuff I'm writing for intellesense and documentation away from the actual code
// Thanks to https://stackoverflow.com/a/79240665/32803329 for the code to do this

/**
 * Test object
 * @typedef {Object} Test
 */

/**
 * The condition of a piece of equipment
 * @typedef {"Excellent" | "Good" | "Fair" | "Needs Repair"} Condition
 * @enum {String}
 */

/**
 * A object representation of a piece of equipment
 * @typedef {Object} Equipment
 * @prop {String} name The name of the equipment
 * @prop {String} category The category this equipment belongs to
 * @prop {Boolean} available Whether this piece of equipment is currently available
 * @prop {Number} dailyRate The daily price rate of renting this piece of equipment
 * @prop {Condition} condition The condition of the equipment
 * @prop {String} serialNumber The serial number of the equipment
 * @prop {Number} purchasePrice The price for buying the equipment
 * @prop {String} location The location where the equipment is located
 * @prop {String[]} tags The tags for this product
 * @prop {String} notes Notes about this piece of equipment
 */



/**
 * An express route
 * @typedef Route
 * @prop {String} path The path the route is bound to
 * @prop {Function} callback The callback function to execute when a request is sent to this path
 */

/**
 * An express GET {@link Route} 
 * @typedef {Route} GETRoute
 * @see Route
 */

/**
 * An express POST {@link Route}
 * @typedef {Route} POSTRoute
 * @see Route
 */

/**
 * An express PUT {@link Route}
 * @typedef {Route} PUTRoute
 * @see Route
 */

/**
 * An express DELETE {@link Route}
 * @typedef {Route} DELRoute
 * @see Route
 */

/**
 * A query parameter
 * @typedef QueryParam
 */

/**
 * A URL parameter
 * @typedef URLParam
 */

/**
 * The JSON body for a request
 * @typedef {Object} JSONBody
 */


export {}