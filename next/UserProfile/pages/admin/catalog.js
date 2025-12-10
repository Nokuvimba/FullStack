import { useContext, useState } from 'react';
import GlobalContext from '../store/globalContext';
import Layout from '../../components/layout/Layout';

function AdminCatalogPage() {
  const globalCtx = useContext(GlobalContext);
  const { orderItems } = globalCtx.theGlobalObject;
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: ''
  });
  
  const [editingItem, setEditingItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleInputChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await globalCtx.updateGlobals({ 
          cmd: 'updateOrderItem', 
          newVal: {
            ...editingItem,
            name: formData.name,
            price: parseFloat(formData.price),
            image: formData.image
          }
        });
        setEditingItem(null);
      } else {
        await globalCtx.updateGlobals({ 
          cmd: 'addOrderItem', 
          newVal: {
            name: formData.name,
            price: parseFloat(formData.price),
            image: formData.image
          }
        });
      }
      setFormData({ name: '', price: '', image: '' });
    } catch (error) {
      console.error('Error saving item:', error);
    }
    setIsSubmitting(false);
  }

  function handleEditItem(item) {
    setEditingItem(item);
    setFormData({ name: item.name, price: item.price.toString(), image: item.image || '' });
  }

  function handleCancelEdit() {
    setEditingItem(null);
    setFormData({ name: '', price: '', image: '' });
  }

  async function handleDeleteItem(itemId) {
    if (confirm('Are you sure you want to delete this item?')) {
      await globalCtx.updateGlobals({ cmd: 'deleteOrderItem', itemId });
    }
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1>Admin Catalog</h1>
        <p className="text-gray-500">Manage available products for user orders</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Add Product Form */}
        <div className="card p-6">
          <h3 className="mb-6">{editingItem ? 'Edit Product' : 'Add New Product'}</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="form-input"
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price (€) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="form-input"
                placeholder="0.00"
                required
              />
            </div>



            <div className="flex gap-2">
              <button 
                type="submit" 
                className="btn btn-primary flex-1"
                disabled={isSubmitting || !formData.name || !formData.price}
              >
                {isSubmitting ? 'Saving...' : (editingItem ? 'Update Product' : 'Add Product')}
              </button>
              {editingItem && (
                <button 
                  type="button" 
                  onClick={handleCancelEdit}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Products List */}
        <div className="card p-6">
          <h3 className="mb-6">Current Products ({orderItems.length})</h3>
          
          {orderItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
              <p>No products in catalog yet</p>
              <p className="text-sm">Add your first product to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orderItems.map((item) => (
                <div key={item.itemId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-gray-500">ID: {item.itemId}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-semibold text-green-600">
                      €{item.price.toFixed(2)}
                    </div>
                    <button 
                      onClick={() => handleEditItem(item)}
                      className="text-blue-600 hover:text-blue-800 p-2"
                      title="Edit product"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => handleDeleteItem(item.itemId)}
                      className="text-red-600 hover:text-red-800 p-2"
                      title="Delete product"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4 mt-8">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{orderItems.length}</div>
          <div className="text-sm text-gray-500">Total Products</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            €{orderItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">Total Value</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            €{orderItems.length > 0 ? (orderItems.reduce((sum, item) => sum + item.price, 0) / orderItems.length).toFixed(2) : '0.00'}
          </div>
          <div className="text-sm text-gray-500">Average Price</div>
        </div>
      </div>
    </Layout>
  );
}

export default AdminCatalogPage;