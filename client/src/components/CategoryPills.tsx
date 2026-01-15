import { cn } from "@/lib/utils";
import { productCategories } from "@shared/schema";
import { Sparkles, Palette, Scissors, Wind, Heart, Shirt, SwatchBook } from "lucide-react";
import { Button } from "@/components/ui/button";

const categoryIcons: Record<string, typeof Sparkles> = {
  Skincare: Sparkles,
  Makeup: Palette,
  Haircare: Scissors,
  Fragrance: Wind,
  Wellness: Heart,
  "T-Shirts": Shirt,
  "Hoodies": SwatchBook,
  "Pants": Shirt,
};

interface CategoryPillsProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

export function CategoryPills({
  selectedCategory,
  onSelectCategory,
}: CategoryPillsProps) {
  return (
    <div className="w-full overflow-x-auto py-4 scrollbar-hide">
      <div className="flex items-center gap-3 min-w-max px-4 md:px-0 md:justify-center">
        <Button
          variant={selectedCategory === null ? "default" : "secondary"}
          size="sm"
          onClick={() => onSelectCategory(null)}
          className="rounded-full"
          data-testid="category-all"
        >
          All Products
        </Button>
        {productCategories.map((category) => {
          const Icon = categoryIcons[category];
          const isSelected = selectedCategory === category;
          return (
            <Button
              key={category}
              variant={isSelected ? "default" : "secondary"}
              size="sm"
              onClick={() => onSelectCategory(category)}
              className="rounded-full gap-2"
              data-testid={`category-${category.toLowerCase()}`}
            >
              <Icon className="h-4 w-4" />
              {category}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
