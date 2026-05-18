const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, '../proto/product.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const productProto = grpc.loadPackageDefinition(packageDefinition).product;

const db = new sqlite3.Database(':memory:'); // Use persistent file in production

db.serialize(() => {
  db.run("CREATE TABLE products (id TEXT PRIMARY KEY, name TEXT, price REAL, description TEXT)");
  db.run("INSERT INTO products (id, name, price, description) VALUES (?, ?, ?, ?)", [uuidv4(), 'Laptop', 1200.0, 'High-end gaming laptop']);
});

const getProduct = (call, callback) => {
  db.get("SELECT * FROM products WHERE id = ?", [call.request.id], (err, row) => {
    if (err) return callback(err);
    if (!row) return callback({ code: grpc.status.NOT_FOUND, message: "Product not found" });
    callback(null, row);
  });
};

const createProduct = (call, callback) => {
  const { name, price, description } = call.request;
  const id = uuidv4();
  db.run("INSERT INTO products (id, name, price, description) VALUES (?, ?, ?, ?)", [id, name, price, description], function(err) {
    if (err) return callback(err);
    callback(null, { id, name, price, description });
  });
};

const updateProduct = (call, callback) => {
  const { id, name, price, description } = call.request;
  db.run("UPDATE products SET name = ?, price = ?, description = ? WHERE id = ?", 
    [name, price, description, id], function(err) {
    if (err) return callback(err);
    if (this.changes === 0) return callback({ code: grpc.status.NOT_FOUND, message: "Product not found" });
    callback(null, { id, name, price, description });
  });
};

const deleteProduct = (call, callback) => {
  db.run("DELETE FROM products WHERE id = ?", [call.request.id], function(err) {
    if (err) return callback(err);
    if (this.changes === 0) return callback({ code: grpc.status.NOT_FOUND, message: "Product not found" });
    callback(null, { success: true });
  });
};

const listProducts = (call, callback) => {
  db.all("SELECT * FROM products", (err, rows) => {
    if (err) return callback(err);
    callback(null, { products: rows });
  });
};

const searchProducts = (call, callback) => {
  const query = `%${call.request.query}%`;
  db.all("SELECT * FROM products WHERE name LIKE ?", [query], (err, rows) => {
    if (err) return callback(err);
    callback(null, { products: rows });
  });
};

const main = () => {
  const server = new grpc.Server();
  server.addService(productProto.ProductService.service, { 
    getProduct, 
    createProduct, 
    listProducts,
    updateProduct,
    deleteProduct,
    searchProducts
  });
  server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
    console.log('Product Service running at http://0.0.0.0:50051');
    server.start();
  });
};

main();
