import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { supabaseAdmin } from '@/integrations/supabase/admin-client';
import { useProducts, useAccessories } from '@/hooks/useProducts';
import { Package, ShoppingBag, Edit, RefreshCw, Plus, Trash2 } from 'lucide-react';

export const AdminProducts = () => {
  const { data: products, isLoading: productsLoading, refetch: refetchProducts } = useProducts();
  const { data: accessories, isLoading: accessoriesLoading, refetch: refetchAccessories } = useAccessories();
  const [activeTab, setActiveTab] = useState('products');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editItem, setEditItem] = useState<{
    id: string;
    name: string;
    price: string;
    description: string;
    stock: string;
    type: 'product' | 'accessory';
  } | null>(null);
  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    edition: '',
    type: 'product' as 'product' | 'accessory'
  });
  const [deleteDialog, setDeleteDialog] = useState<{open: boolean, id: string, type: 'product' | 'accessory', name: string}>({open: false, id: '', type: 'product', name: ''});

  const handleRefresh = async () => {
    await Promise.all([refetchProducts(), refetchAccessories()]);
    toast.success('Data refreshed');
  };

  const editProduct = (product) => {
    setEditItem({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      description: product.description || '',
      stock: (product.stock || 0).toString(),
      type: 'product'
    });
    setIsEditDialogOpen(true);
  };

  const editAccessory = (accessory) => {
    setEditItem({
      id: accessory.id,
      name: accessory.name,
      price: accessory.price.toString(),
      description: accessory.note || '',
      stock: '30',
      type: 'accessory'
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    
    setIsSubmitting(true);
    
    try {
      const newPrice = parseFloat(editItem.price);
      
      if (isNaN(newPrice)) {
        toast.error('Please enter a valid price');
        return;
      }
      
      if (editItem.type === 'product') {
        const stockValue = parseInt(editItem.stock) || 0;
        const { error } = await supabaseAdmin
          .from('products')
          .update({ 
            name: editItem.name,
            price: newPrice,
            description: editItem.description,
            stock: stockValue
          })
          .eq('id', editItem.id);
          
        if (error) throw error;
        toast.success('Product updated successfully');
        refetchProducts();
      } else {
        const { error } = await supabaseAdmin
          .from('accessories')
          .update({ 
            name: editItem.name,
            price: newPrice,
            note: editItem.description
          })
          .eq('id', editItem.id);
          
        if (error) throw error;
        toast.success('Accessory updated successfully');
        refetchAccessories();
      }
      
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating:', error);
      toast.error(`Failed to update: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdd = async () => {
    if (!newItem.name || !newItem.price || (newItem.type === 'product' && !newItem.edition)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const price = parseFloat(newItem.price);
      
      if (isNaN(price)) {
        toast.error('Please enter a valid price');
        return;
      }
      
      if (newItem.type === 'product') {
        const stockValue = parseInt(newItem.stock) || 0;
        const { error } = await supabaseAdmin
          .from('products')
          .insert({ 
            name: newItem.name,
            price: price,
            description: newItem.description,
            edition: newItem.edition,
            stock: stockValue
          });
          
        if (error) throw error;
        toast.success('Product added successfully');
        refetchProducts();
      } else {
        const { error } = await supabaseAdmin
          .from('accessories')
          .insert({ 
            name: newItem.name,
            price: price,
            note: newItem.description
          });
          
        if (error) throw error;
        toast.success('Accessory added successfully');
        refetchAccessories();
      }
      
      setNewItem({ name: '', price: '', description: '', stock: '', edition: '', type: 'product' });
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error adding:', error);
      toast.error(`Failed to add: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    try {
      if (deleteDialog.type === 'product') {
        const { error } = await supabaseAdmin
          .from('products')
          .delete()
          .eq('id', deleteDialog.id);
          
        if (error) throw error;
        toast.success('Product deleted successfully');
        refetchProducts();
      } else {
        const { error } = await supabaseAdmin
          .from('accessories')
          .delete()
          .eq('id', deleteDialog.id);
          
        if (error) throw error;
        toast.success('Accessory deleted successfully');
        refetchAccessories();
      }
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error(`Failed to delete: ${error.message}`);
    }
    setDeleteDialog({open: false, id: '', type: 'product', name: ''});
  };

  const openAddDialog = (type: 'product' | 'accessory') => {
    setNewItem({ ...newItem, type });
    setIsAddDialogOpen(true);
  };

  if (productsLoading || accessoriesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <RefreshCw className="h-8 w-8 text-primary animate-spin mb-2" />
          <p className="text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 mt-1">Manage your products and accessories</p>
        </div>
        <Button 
          onClick={handleRefresh} 
          variant="outline" 
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="products" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 w-[400px]">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="accessories">Accessories</TabsTrigger>
        </TabsList>
        
        <TabsContent value="products" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Products</CardTitle>
                  <CardDescription>
                    {products?.length || 0} products available
                  </CardDescription>
                </div>
                <Button onClick={() => openAddDialog('product')} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products?.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-900">No products found</h3>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products?.map((product) => (
                      <Card key={product.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <h3 className="font-medium text-lg">{product.name}</h3>
                          <p className="text-lg font-bold mt-2">{product.price.toLocaleString()} BDT</p>
                          <p className="text-sm text-gray-600 mt-1">Stock: {product.stock || 0}</p>
                          <div className="flex gap-2 mt-4">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => editProduct(product)}
                            >
                              <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => setDeleteDialog({open: true, id: product.id, type: 'product', name: product.name})}
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="accessories" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Accessories</CardTitle>
                  <CardDescription>
                    {accessories?.length || 0} accessories available
                  </CardDescription>
                </div>
                <Button onClick={() => openAddDialog('accessory')} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Accessory
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {accessories?.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-900">No accessories found</h3>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {accessories?.map((accessory) => (
                      <Card key={accessory.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <h3 className="font-medium text-lg">{accessory.name}</h3>
                          <p className="text-lg font-bold mt-2">{accessory.price.toLocaleString()} BDT</p>
                          <div className="flex gap-2 mt-4">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => editAccessory(accessory)}
                            >
                              <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => setDeleteDialog({open: true, id: accessory.id, type: 'accessory', name: accessory.name})}
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit {editItem?.type === 'product' ? 'Product' : 'Accessory'}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {editItem && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={editItem.name}
                    onChange={(e) => setEditItem({...editItem, name: e.target.value})}
                    placeholder="Enter name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price (BDT)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={editItem.price}
                    onChange={(e) => setEditItem({...editItem, price: e.target.value})}
                    placeholder="Enter price"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">{editItem.type === 'product' ? 'Description' : 'Note'}</Label>
                  <Input
                    id="description"
                    value={editItem.description}
                    onChange={(e) => setEditItem({...editItem, description: e.target.value})}
                    placeholder={`Enter ${editItem.type === 'product' ? 'description' : 'note'}`}
                  />
                </div>
                {editItem.type === 'product' && (
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={editItem.stock}
                      onChange={(e) => setEditItem({...editItem, stock: e.target.value})}
                      placeholder="Enter stock quantity"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New {newItem.type === 'product' ? 'Product' : 'Accessory'}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newName">Name *</Label>
                <Input
                  id="newName"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  placeholder="Enter name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPrice">Price (BDT) *</Label>
                <Input
                  id="newPrice"
                  type="number"
                  value={newItem.price}
                  onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                  placeholder="Enter price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newDescription">{newItem.type === 'product' ? 'Description' : 'Note'}</Label>
                <Input
                  id="newDescription"
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                  placeholder={`Enter ${newItem.type === 'product' ? 'description' : 'note'}`}
                />
              </div>
              {newItem.type === 'product' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="newEdition">Edition *</Label>
                    <Input
                      id="newEdition"
                      value={newItem.edition}
                      onChange={(e) => setNewItem({...newItem, edition: e.target.value})}
                      placeholder="Enter edition (e.g., base, lifestyle)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newStock">Stock Quantity</Label>
                    <Input
                      id="newStock"
                      type="number"
                      value={newItem.stock}
                      onChange={(e) => setNewItem({...newItem, stock: e.target.value})}
                      placeholder="Enter stock quantity"
                    />
                  </div>

                </>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({...deleteDialog, open})}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete {deleteDialog.type === 'product' ? 'Product' : 'Accessory'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              Are you sure you want to delete <strong>"{deleteDialog.name}"</strong>?
              <br /><br />
              This action cannot be undone and will permanently remove this {deleteDialog.type} from your inventory.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};