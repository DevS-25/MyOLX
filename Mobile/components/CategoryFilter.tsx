import { ScrollView, Text, TouchableOpacity } from "react-native";
import { CATEGORIES, Category } from "../types";

interface Props {
  selected: Category;
  onSelect: (category: Category) => void;
}

export function CategoryFilter({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="py-2"
      contentContainerClassName="px-4 gap-2"
    >
      {CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat}
          onPress={() => onSelect(cat)}
          className={`px-4 py-1.5 rounded-full border ${
            selected === cat
              ? "bg-primary border-primary"
              : "bg-white border-border"
          }`}
          activeOpacity={0.8}
        >
          <Text
            className={`text-sm font-medium ${
              selected === cat ? "text-white" : "text-text-secondary"
            }`}
          >
            {cat}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
