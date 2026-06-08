import { CategoryRepository } from "@/repositories/category.repository";
import { categoryToDto } from "@/services/mappers";
import { slugify } from "@/lib/utils";
import { categorySchema, type CategoryInput } from "@/validations/category";

export class CategoryService {
  constructor(private readonly categoryRepository = new CategoryRepository()) {}

  async list(search?: string) {
    const categories = await this.categoryRepository.findMany(search);
    return categories.map(categoryToDto);
  }

  async create(input: CategoryInput) {
    const data = categorySchema.parse(input);
    const category = await this.categoryRepository.create({
      name: data.name,
      slug: data.slug ? slugify(data.slug) : slugify(data.name),
      description: data.description ?? null
    });
    return categoryToDto(category);
  }

  async update(id: string, input: CategoryInput) {
    const data = categorySchema.parse(input);
    const category = await this.categoryRepository.update(id, {
      name: data.name,
      slug: data.slug ? slugify(data.slug) : slugify(data.name),
      description: data.description ?? null
    });
    return categoryToDto(category);
  }

  async delete(id: string) {
    await this.categoryRepository.delete(id);
  }
}
