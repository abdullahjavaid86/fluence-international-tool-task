import { v, type VLiteral } from "convex/values";
import { CATEGORIES } from "../../constants/categories";
import { CONDITIONS } from "../../constants/conditions";

type Literals<T extends string> = [VLiteral<T>, VLiteral<T>, ...VLiteral<T>[]];

export const literals = <T extends string>(values: readonly T[]) =>
  v.union(...(values.map((value) => v.literal(value)) as Literals<T>));

export const toolFields = {
  name: v.string(),
  category: literals(CATEGORIES),
  condition: literals(CONDITIONS),
  description: v.string(),
};
