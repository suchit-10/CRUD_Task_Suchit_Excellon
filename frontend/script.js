const API_URL = 'http://localhost:5000/api/items';

// Load items when page loads
document.addEventListener('DOMContentLoaded', loadItems);

// Form submission
document.getElementById('item-form').addEventListener('submit', handleSubmit);

async function loadItems() {
    try {
        const response = await fetch(API_URL);
        const items = await response.json();
        displayItems(items);
    } catch (error) {
        console.error('Error loading items:', error);
    }
}

function displayItems(items) {
    const tbody = document.getElementById('items-tbody');
    tbody.innerHTML = '';
    
    items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.description}</td>
            <td class="price">$${parseFloat(item.price).toFixed(2)}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editItem('${item.id}')">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteItem('${item.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('item-id').value;
    const name = document.getElementById('name').value;
    const description = document.getElementById('description').value;
    const price = parseFloat(document.getElementById('price').value);
    
    const item = { name, description, price };
    
    try {
        if (id) {
            // Update existing item
            await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        } else {
            // Create new item
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        }
        
        resetForm();
        loadItems();
    } catch (error) {
        console.error('Error saving item:', error);
    }
}

async function editItem(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const item = await response.json();
        
        document.getElementById('item-id').value = item.id;
        document.getElementById('name').value = item.name;
        document.getElementById('description').value = item.description;
        document.getElementById('price').value = item.price;
        
        document.getElementById('form-title').textContent = 'Edit Item';
        document.getElementById('submit-btn').textContent = 'Update Item';
        document.getElementById('cancel-btn').style.display = 'inline-block';
    } catch (error) {
        console.error('Error loading item:', error);
    }
}

async function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            loadItems();
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    }
}

function cancelEdit() {
    resetForm();
}

function resetForm() {
    document.getElementById('item-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-btn').style.display = 'none';
}