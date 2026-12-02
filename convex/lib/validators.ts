import { v, type VLiteral } from "convex/values";

type Literals<T extends string> = [VLiteral<T>, VLiteral<T>, ...VLiteral<T>[]];

export const literals = <T extends string>(values: readonly T[]) =>
  v.union(...(values.map((value) => v.literal(value)) as Literals<T>));
