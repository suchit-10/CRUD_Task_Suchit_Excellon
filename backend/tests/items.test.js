const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../server');

const DATA_PATH = path.join(__dirname, '..', 'data', 'items.json');
const BACKUP_PATH = path.join(__dirname, '..', 'data', 'items.backup.json');

// Test data
const testItem = {
  name: 'Test Item',
  description: 'Test Description',
  price: 99.99
};

const invalidItem = {
  description: 'Missing name and price'
};

describe('Items API', () => {
  beforeAll(async () => {
    // Backup original data
    try {
      const data = await fs.readFile(DATA_PATH, 'utf8');
      await fs.writeFile(BACKUP_PATH, data);
    } catch (error) {
      console.log('No existing data to backup');
    }
  });

  afterAll(async () => {
    // Restore original data
    try {
      const backup = await fs.readFile(BACKUP_PATH, 'utf8');
      await fs.writeFile(DATA_PATH, backup);
      await fs.unlink(BACKUP_PATH);
    } catch (error) {
      console.log('No backup to restore');
    }
  });

  beforeEach(async () => {
    // Reset to initial test data
    const initialData = [
      { id: '1', name: 'Laptop', description: 'Gaming laptop', price: 1200.00 },
      { id: '2', name: 'Phone', description: 'Smartphone', price: 800.00 }
    ];
    await fs.writeFile(DATA_PATH, JSON.stringify(initialData, null, 2));
  });

  // GET Tests
  describe('GET /api/items', () => {
    test('should get all items', async () => {
      const response = await request(app).get('/api/items');
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('price');
    });

    test('should return empty array when no items exist', async () => {
      await fs.writeFile(DATA_PATH, JSON.stringify([]));
      
      const response = await request(app).get('/api/items');
      
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/items/:id', () => {
    test('should get item by valid ID', async () => {
      const response = await request(app).get('/api/items/1');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', '1');
      expect(response.body).toHaveProperty('name', 'Laptop');
    });

    test('should return 404 for non-existent ID', async () => {
      const response = await request(app).get('/api/items/999');
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message', 'Item not found');
    });

    test('should handle null/undefined ID', async () => {
      const response = await request(app).get('/api/items/null');
      
      expect(response.status).toBe(404);
    });

    test('should handle empty string ID', async () => {
      const response = await request(app).get('/api/items/');
      
      expect(response.status).toBe(200); // Returns all items
    });
  });

  // POST Tests
  describe('POST /api/items', () => {
    test('should create new item with valid data', async () => {
      const response = await request(app)
        .post('/api/items')
        .send(testItem);
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', testItem.name);
      expect(response.body).toHaveProperty('price', testItem.price);
    });

    test('should auto-increment ID', async () => {
      const response1 = await request(app)
        .post('/api/items')
        .send(testItem);
      
      const response2 = await request(app)
        .post('/api/items')
        .send({ ...testItem, name: 'Second Item' });
      
      expect(response1.body.id).toBe('3');
      expect(response2.body.id).toBe('4');
    });

    test('should reject item without name', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ description: 'No name', price: 100 });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message', 'Name is required');
    });

    test('should reject item without price', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'No price', description: 'Test' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message', 'Price is required and must be a number');
    });

    test('should reject item with invalid price', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'Invalid price', price: 'not-a-number' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message', 'Price is required and must be a number');
    });

    test('should handle null values', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: null, description: null, price: null });
      
      expect(response.status).toBe(400);
    });

    test('should handle empty request body', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({});
      
      expect(response.status).toBe(400);
    });

    test('should create item with default description', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'No description', price: 50 });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('description', '');
    });
  });

  // PUT Tests
  describe('PUT /api/items/:id', () => {
    test('should update existing item', async () => {
      const updateData = { name: 'Updated Laptop', price: 1500 };
      
      const response = await request(app)
        .put('/api/items/1')
        .send(updateData);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('name', 'Updated Laptop');
      expect(response.body).toHaveProperty('price', 1500);
      expect(response.body).toHaveProperty('id', '1');
    });

    test('should partially update item', async () => {
      const response = await request(app)
        .put('/api/items/1')
        .send({ price: 999 });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('name', 'Laptop'); // Original name
      expect(response.body).toHaveProperty('price', 999); // Updated price
    });

    test('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .put('/api/items/999')
        .send({ name: 'Not found' });
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message', 'Item not found');
    });

    test('should handle empty update data', async () => {
      const response = await request(app)
        .put('/api/items/1')
        .send({});
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', '1');
    });

    test('should not change ID during update', async () => {
      const response = await request(app)
        .put('/api/items/1')
        .send({ id: '999', name: 'Try to change ID' });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', '1'); // ID should remain unchanged
    });

    test('should handle null values in update', async () => {
      const response = await request(app)
        .put('/api/items/1')
        .send({ name: null, description: null });
      
      expect(response.status).toBe(200);
    });
  });

  // DELETE Tests
  describe('DELETE /api/items/:id', () => {
    test('should delete existing item', async () => {
      const response = await request(app).delete('/api/items/1');
      
      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
      
      // Verify item is deleted
      const getResponse = await request(app).get('/api/items/1');
      expect(getResponse.status).toBe(404);
    });

    test('should return 404 for non-existent item', async () => {
      const response = await request(app).delete('/api/items/999');
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message', 'Item not found');
    });

    test('should handle null ID', async () => {
      const response = await request(app).delete('/api/items/null');
      
      expect(response.status).toBe(404);
    });

    test('should handle undefined ID', async () => {
      const response = await request(app).delete('/api/items/undefined');
      
      expect(response.status).toBe(404);
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    test('should handle malformed JSON file', async () => {
      await fs.writeFile(DATA_PATH, 'invalid json');
      
      const response = await request(app).get('/api/items');
      expect(response.status).toBe(500);
    });

    test('should handle missing data file', async () => {
      await fs.unlink(DATA_PATH);
      
      const response = await request(app).get('/api/items');
      expect(response.status).toBe(500);
    });

    test('should handle very large price values', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'Expensive', price: 999999999.99 });
      
      expect(response.status).toBe(201);
    });

    test('should handle special characters in name', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ name: 'Special!@#$%^&*()_+', price: 100 });
      
      expect(response.status).toBe(201);
    });

    test('should handle very long strings', async () => {
      const longString = 'a'.repeat(1000);
      const response = await request(app)
        .post('/api/items')
        .send({ name: longString, price: 100 });
      
      expect(response.status).toBe(201);
    });
  });

  // Invalid Routes
  describe('Invalid Routes', () => {
    test('should return 404 for invalid route', async () => {
      const response = await request(app).get('/api/invalid');
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message', 'Route not found');
    });

    test('should handle invalid HTTP methods', async () => {
      const response = await request(app).patch('/api/items/1');
      
      expect(response.status).toBe(404);
    });
  });
});