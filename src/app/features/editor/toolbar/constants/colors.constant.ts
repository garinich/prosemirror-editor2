export interface EditorColor {
  readonly name: string;
  readonly value: string;
}

export const EDITOR_COLORS: readonly EditorColor[] = [
  { name: 'Black', value: '#000000' },
  { name: 'Dark Gray', value: '#4D4D4D' },
  { name: 'Gray', value: '#808080' },
  { name: 'Silver', value: '#C0C0C0' },
  { name: 'White', value: '#FFFFFF' },
  { name: 'Maroon', value: '#800000' },
  { name: 'Red', value: '#FF0000' },
  { name: 'Orange', value: '#FF6600' },
  { name: 'Yellow', value: '#FFFF00' },
  { name: 'Olive', value: '#808000' },
  { name: 'Green', value: '#008000' },
  { name: 'Lime', value: '#00CC00' },
  { name: 'Teal', value: '#008080' },
  { name: 'Cyan', value: '#00CCCC' },
  { name: 'Navy', value: '#000080' },
  { name: 'Blue', value: '#0000FF' },
  { name: 'Royal Blue', value: '#4169E1' },
  { name: 'Purple', value: '#800080' },
  { name: 'Violet', value: '#8B00FF' },
  { name: 'Pink', value: '#FF69B4' },
  { name: 'Brown', value: '#A52A2A' },
  { name: 'Coral', value: '#FF7F50' },
];
