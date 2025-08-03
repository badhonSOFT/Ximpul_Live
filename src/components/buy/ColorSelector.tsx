import { useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Check, Lock } from 'lucide-react';
import { Color } from '@/types/buySection';

interface ColorSelectorProps {
  colors: Color[];
  selectedColor: string;
  selectedEdition: string;
  onColorChange: (value: string) => void;
  editions: any[];
}

export const ColorSelector = ({ colors, selectedColor, selectedEdition, onColorChange, editions }: ColorSelectorProps) => {
  const isDisabled = !selectedEdition;
  const [showStockAlert, setShowStockAlert] = useState(false);
  const [pendingColor, setPendingColor] = useState('');
  
  const handleColorChange = (colorValue: string) => {
    const selectedEditionData = editions.find(e => e.value === selectedEdition);
    if (selectedEditionData) {
      const stockField = colorValue === 'obsidian' ? 'stock_black' : 'stock_grey';
      const stock = selectedEditionData[stockField] || 0;
      
      if (stock <= 0) {
        setPendingColor(colorValue);
        setShowStockAlert(true);
        return;
      }
    }
    onColorChange(colorValue);
  };
  
  const handleConfirmSelection = () => {
    onColorChange(pendingColor);
    setShowStockAlert(false);
    setPendingColor('');
  };
  
  const handleCancelSelection = () => {
    setShowStockAlert(false);
    setPendingColor('');
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${isDisabled ? 'opacity-50' : ''}`}>
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold text-gray-900">2. Choose Color</h3>
          {isDisabled && <Lock className="w-4 h-4 text-gray-400" />}
        </div>
        {isDisabled && (
          <p className="text-sm text-gray-500 mt-1">Please select an edition first</p>
        )}
      </div>
      <div className="p-6">
        <RadioGroup 
          value={selectedColor} 
          onValueChange={selectedEdition ? handleColorChange : undefined} 
          className="space-y-3"
          disabled={isDisabled}
        >
          {colors.map(color => (
            <div key={color.value} className={`flex items-center space-x-4 p-4 rounded-lg border transition-all ${
              isDisabled 
                ? 'border-gray-200 cursor-not-allowed' 
                : selectedColor === color.value 
                  ? 'border-gray-900 bg-gray-100 cursor-pointer' 
                  : 'border-gray-200 cursor-pointer hover:border-gray-300'
            }`}>
              <RadioGroupItem value={color.value} id={color.value} disabled={isDisabled} />
              <div className="w-6 h-6 rounded-full border border-gray-300" style={{
                backgroundColor: color.color
              }} />
              <label htmlFor={color.value} className={`text-base font-medium flex-1 ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                {color.name}
              </label>
              {selectedColor === color.value && <Check className="w-5 h-5 text-gray-900" />}
            </div>
          ))}
        </RadioGroup>
      </div>
      
      <AlertDialog open={showStockAlert} onOpenChange={setShowStockAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Out of Stock Notice</AlertDialogTitle>
            <AlertDialogDescription>
              Your selected edition is out of stock. For that reason, the delivery will delay to 2 to 3 weeks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelSelection}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSelection}>Confirm Selection</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
