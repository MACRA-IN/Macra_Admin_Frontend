/**
 * @file JSDoc Type Definitions for Macra Admin Domain Entities
 */

/**
 * @typedef {'SUPER_ADMIN' | 'OPERATIONS_MANAGER' | 'FINANCE_MANAGER' | 'SUPPORT_MANAGER'} AdminRole
 */

/**
 * @typedef {Object} AdminUser
 * @property {string} id
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 * @property {AdminRole} role
 * @property {string[]} cityIds - Authorized city IDs ('*' for all)
 * @property {boolean} isActive
 * @property {number} permVersion
 * @property {string} [lastLoginAt]
 * @property {string} createdAt
 */

/**
 * @typedef {'PLACED' | 'ACCEPTED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'} OrderStatus
 */

/**
 * @typedef {'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'} PaymentStatus
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} dishId
 * @property {string} dishName
 * @property {number} quantity
 * @property {number} price - In integer paise
 * @property {number} total - In integer paise
 * @property {string} [specialInstructions]
 */

/**
 * @typedef {Object} OrderTimelineEntry
 * @property {OrderStatus} status
 * @property {string} timestamp
 * @property {string} [actor]
 * @property {string} [notes]
 */

/**
 * @typedef {Object} Order
 * @property {string} id - e.g. 'MAC-2026-00125'
 * @property {string} customerId
 * @property {string} customerName
 * @property {string} customerPhone
 * @property {string} cityId
 * @property {string} cityName
 * @property {string} kitchenId
 * @property {string} kitchenName
 * @property {string} [raiderId]
 * @property {string} [raiderName]
 * @property {OrderStatus} status
 * @property {PaymentStatus} paymentStatus
 * @property {OrderItem[]} items
 * @property {number} subtotal - In integer paise
 * @property {number} discount - In integer paise
 * @property {number} taxes - In integer paise
 * @property {number} deliveryFee - In integer paise
 * @property {number} total - In integer paise
 * @property {string} deliveryAddress
 * @property {string} [deliveryNotes]
 * @property {boolean} isDelayed
 * @property {number} estimatedDeliveryMinutes
 * @property {OrderTimelineEntry[]} timeline
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'UNAVAILABLE' | 'ARCHIVED'} DishPublishStatus
 */

/**
 * @typedef {Object} DishIngredient
 * @property {string} id
 * @property {string} name
 * @property {number} quantity
 * @property {string} unit - 'g' | 'ml' | 'piece'
 * @property {string} [allergen]
 */

/**
 * @typedef {Object} DishNutrition
 * @property {number} calories - kcal
 * @property {number} protein - grams
 * @property {number} carbs - grams
 * @property {number} fats - grams
 * @property {number} fiber - grams
 */

/**
 * @typedef {Object} Dish
 * @property {string} id
 * @property {string} name
 * @property {string} categoryId
 * @property {string} categoryName
 * @property {string} description
 * @property {string[]} images
 * @property {number} basePrice - In integer paise
 * @property {number} taxRatePercent - e.g. 5 for 5% GST
 * @property {DishPublishStatus} status
 * @property {DishIngredient[]} ingredients
 * @property {DishNutrition} nutrition
 * @property {string[]} allergens
 * @property {Record<string, { available: boolean, priceOverridePaise?: number }>} kitchenAvailability
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {'OPEN' | 'BUSY' | 'DEGRADED' | 'OFFLINE'} KitchenStatus
 */

/**
 * @typedef {Object} Kitchen
 * @property {string} id
 * @property {string} name
 * @property {string} cityId
 * @property {string} cityName
 * @property {string} address
 * @property {KitchenStatus} status
 * @property {number} activeOrdersCount
 * @property {number} lowStockAlertsCount
 * @property {number} lat
 * @property {number} lng
 * @property {string} openedAt
 * @property {string} closesAt
 */

/**
 * @typedef {'IDLE' | 'ASSIGNED' | 'AT_KITCHEN' | 'EN_ROUTE' | 'DELIVERING' | 'OFFLINE'} RaiderStatus
 */

/**
 * @typedef {Object} Raider
 * @property {string} id
 * @property {string} name
 * @property {string} phone
 * @property {string} cityId
 * @property {RaiderStatus} status
 * @property {number} lat
 * @property {number} lng
 * @property {number} speedKmH
 * @property {number} batteryLevelPercent
 * @property {string} lastTelemetryAt
 * @property {boolean} isStaleGps
 * @property {string} [activeOrderId]
 */

export {};

