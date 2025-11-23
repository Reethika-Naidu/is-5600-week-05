// orders.js
const cuid = require('cuid')
const db = require('./db')

const Order = db.model('Order', {
  _id: { type: String, default: cuid },
  buyerEmail: { type: String, required: true },
  products: [{
    type: String,
    ref: 'Product',
    index: true,
    required: true
  }],
  status: {
    type: String,
    index: true,
    default: 'CREATED',
    enum: ['CREATED', 'PENDING', 'COMPLETED']
  }
})

async function list(options = {}) {
  const { offset = 0, limit = 25, productId, status } = options

  const productQuery = productId ? { products: productId } : {}
  const statusQuery = status ? { status } : {}

  const query = { ...productQuery, ...statusQuery }

  return await Order.find(query)
    .sort({ _id: 1 })
    .skip(offset)
    .limit(limit)
}

async function get(_id) {
  return await Order.findById(_id)
    .populate('products')
    .exec()
}

async function create(fields) {
  const order = await new Order(fields).save()
  await order.populate('products')
  return order
}

// ⭐ STEP 10: UPDATE ORDER
async function edit(_id, changes) {
  const order = await get(_id)

  Object.keys(changes).forEach(key => {
    order[key] = changes[key]
  })

  await order.save()
  await order.populate('products')
  return order
}

// ⭐ STEP 10: DELETE ORDER
async function destroy(_id) {
  return await Order.deleteOne({ _id })
}

module.exports = {
  list,
  get,
  create,
  edit,
  destroy
}
