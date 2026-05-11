
import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  image?: string;
  isHidden?: boolean;
}

interface CategoryGridPageProps {
  categories: Category[];
  onCategoryClick: (categoryName: string) => void;
  onBack: () => void;
}

const CategoryGridPage: React.FC<CategoryGridPageProps> = ({ categories, onCategoryClick, onBack }) => {
  const visibleCategories = categories.filter(c => !c.isHidden);

  return (
    <div className="flex-grow container mx-auto px-4 py-8 animate-fade-in">
      <header className="mb-8 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-500 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Categorias</h1>
      </header>

      <div className="grid grid-cols-1 divide-y divide-gray-100 bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {visibleCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryClick(category.name)}
            className="flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-4">
              {category.image ? (
                <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center p-1">
                  <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-full" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold uppercase">
                  {category.name.substring(0, 1)}
                </div>
              )}
              <span className="text-base font-medium text-gray-700">{category.name}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
        ))}
      </div>
      
      {visibleCategories.length === 0 && (
        <div className="py-20 text-center text-gray-400">
          Nenhuma categoria disponível no momento.
        </div>
      )}
    </div>
  );
};

export default CategoryGridPage;
