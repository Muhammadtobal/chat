import { EntityMetadata, getMetadataArgsStorage, ObjectLiteral, Repository, SelectQueryBuilder } from "typeorm";
import { IPaginationMeta } from "nestjs-typeorm-paginate";
import { HttpException, HttpStatus } from "@nestjs/common";
import * as path from "path";
import { diskStorage } from "multer";
import { DataSource } from "typeorm";

import { extname } from "path";

import {
  InInputSchema,
  ListOfIdsInputSchema,
  MatchInputSchema,
  MaxDateInputSchema,
  MaxNumberInputSchema,
  MinDateInputSchema,
  MinNumberInputSchema,
  RangeDateInputSchema,
  RangeNumberInputSchema,
  SingleDateInputSchema,
  SingleNumberInputSchema,
} from "./types/zod-schemas";
import {
  ListOfIdsInput,
  MatchInput,
  MaxDateInput,
  MaxNumberInput,
  MinDateInput,
  MinNumberInput,
  SingleDateInput,
  SingleNumberInput,
} from "./types/graphql-input-types";
import { PaginationMetadata } from "./types/pagination-metadata";

import { FilesInterceptor } from "@nestjs/platform-express";
import { ConfigService } from "@nestjs/config";

export function generateQuerySorts<T>(
  // @ts-ignore
  query: SelectQueryBuilder<T>,
  filter: any,
  entity: Function,
  entityName: string,
) {
  if (
    filter.sort &&
    isValidColumn(entity, filter.sort.by.split(".")[0]) &&
    ["ASC", "DESC"].includes(filter.sort.type)
  ) {



    if (
      filter.sort.by.split(".")[0] === "counts" &&
      filter.sort.by.split(".")[1]
    )
      query.orderBy(
        `JSON_EXTRACT(${entityName}.counts, '$.${filter.sort.by.split(".")[1]}')`,
        `${filter.sort.type}` as "ASC" | "DESC",
      );
    else
      query.orderBy(
        `${entityName}.${filter.sort.by}`,
        `${filter.sort.type}` as "ASC" | "DESC",
      );
  } else query.orderBy(`${entityName}.id`, `DESC`);
}
export function isValidColumn(entity: Function, columnName: string): boolean {
  const columns = getMetadataArgsStorage()
    .columns.filter((col) => col.target === entity)
    .map((col) => col.propertyName);

  return columns.includes(columnName as string);
}

export function generateQueryConditions<T>(
  // @ts-ignore
  query: SelectQueryBuilder<T>,
  filter: any,
  entityName: string,
) {
  // TODO: SingleIdInputSchema is missed !
  for (const key in filter) {
    const columnMap: Record<string, string> = {
      filter_name: "name",
      filter_key: "key",
      filter_string_value: "string_value",
      filter_number_value: "number_value",
      filter_filter_type: "filter_type",
      filter_filter_shape: "filter_shape",
      filter_sub_filter_id: "sub_filter_id",
    };
    if (filter.favorite_type?.filter_type) {
      const ft = filter.favorite_type.filter_type;
      if (
        MatchInputSchema.safeParse(ft).success &&
        hasOnlySpecificProperties(ft, ["op", "value"])
      ) {
        if (ft.op === "full") {
          query.andWhere("favorite.filter_type = :filter_type", {
            filter_type: ft.value,
          });
        } else {
          query.andWhere("favorite.filter_type ILIKE :filter_type", {
            filter_type: `%${ft.value}%`,
          });
        }
      }
    }

    if (filter.filters?.length) {
      filter.filters.forEach((f, index) => {
        const subQueryConditions: string[] = [];
        const params: Record<string, any> = {};

        for (const subKey in f) {
          const value = f[subKey];

          const column = columnMap[subKey];
          if (!column) continue;
          const alias = `fil.${column}`;

          if (
            MatchInputSchema.safeParse(value).success &&
            hasOnlySpecificProperties(value, ["op", "value"])
          ) {
            if (value.op === "full") {
              subQueryConditions.push(`${alias} = :${subKey}${index}`);
              params[`${subKey}${index}`] = value.value;
            } else {
              subQueryConditions.push(`${alias} ILIKE :${subKey}${index}`);
              params[`${subKey}${index}`] = `%${value.value}%`;
            }
          }

          if (
            SingleNumberInputSchema.safeParse(value).success &&
            hasOnlySpecificProperties(value, ["value"])
          ) {
            subQueryConditions.push(`${alias} = :${subKey}${index}`);
            params[`${subKey}${index}`] = value.value;
          }

          if (
            MinNumberInputSchema.safeParse(value).success &&
            hasOnlySpecificProperties(value, ["min"])
          ) {
            subQueryConditions.push(`${alias} >= :${subKey}${index}`);
            params[`${subKey}${index}`] = value.min;
          }

          if (
            MaxNumberInputSchema.safeParse(value).success &&
            hasOnlySpecificProperties(value, ["max"])
          ) {
            subQueryConditions.push(`${alias} <= :${subKey}${index}`);
            params[`${subKey}${index}`] = value.max;
          }

          if (RangeNumberInputSchema.safeParse(value).success) {
            subQueryConditions.push(
              `${alias} BETWEEN :${subKey}${index}Min AND :${subKey}${index}Max`,
            );
            params[`${subKey}${index}Min`] = value.min;
            params[`${subKey}${index}Max`] = value.max;
          }
        }

        if (subQueryConditions.length > 0) {
          query.andWhere(
            `
            EXISTS (
              SELECT 1 FROM filter_entity fe
              INNER JOIN filter fil ON fil.id = fe.filter_id
              WHERE fe.${entityName}_id = ${entityName}.id
              AND ${subQueryConditions.join(" AND ")}
            )
            `,
            params,
          );
        }
      });
    }

    if (typeof filter[key] === "boolean")
      query.andWhere(`${entityName}.${key} = :${key}`, {
        [key]: filter[key],
      });

    if (
      SingleDateInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["value"])
    )
      query.andWhere(`${entityName}.${key} = :${key}`, {
        [key]: (filter[key] as SingleDateInput).value,
      });

    if (
      MinDateInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["min"])
    )
      query.andWhere(`${entityName}.${key} >= :${key}`, {
        [key]: (filter[key] as MinDateInput).min,
      });

    if (
      MaxDateInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["max"])
    )
      query.andWhere(`${entityName}.${key} < :${key}`, {
        [key]: (filter[key] as MaxDateInput).max,
      });

    if (RangeDateInputSchema.safeParse(filter[key]).success)
      query.andWhere(
        `${entityName}.${key} BETWEEN :${key}_min AND :${key}_max`,
        {
          [`${key}_min`]: filter[key].min,
          [`${key}_max`]: filter[key].max,
        },
      );

    if (
      SingleNumberInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["value"])
    )
      query.andWhere(`${entityName}.${key} = :${key}`, {
        [key]: (filter[key] as SingleNumberInput).value,
      });

    if (
      MinNumberInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["min"])
    )
      query.andWhere(`${entityName}.${key} >= :${key}`, {
        [key]: (filter[key] as MinNumberInput).min,
      });

    if (
      MaxNumberInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["max"])
    )
      query.andWhere(`${entityName}.${key} < :${key}`, {
        [key]: (filter[key] as MaxNumberInput).max,
      });

    if (RangeNumberInputSchema.safeParse(filter[key]).success)
      query.andWhere(
        `${entityName}.${key} BETWEEN :${key}_min AND :${key}_max`,
        {
          [`${key}_min`]: filter[key].min,
          [`${key}_max`]: filter[key].max,
        },
      );

    if (
      ListOfIdsInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["ids"])
    )
      query.andWhere(`${entityName}.${key} IN (:...${key}s)`, {
        [key + "s"]: (filter[key] as ListOfIdsInput).ids,
      });

    if (MatchInputSchema.safeParse(filter[key]).success) {
      if ((filter[key] as MatchInput).op === "full")
        query.andWhere(`${entityName}.${key} = :${key}`, {
          [key]: (filter[key] as MatchInput).value,
        });
      else
        query.andWhere(`${entityName}.${key} LIKE :${key}`, {
          [key]: `%${(filter[key] as MatchInput).value}%`,
        });
    }

    if (
      InInputSchema.safeParse(filter[key]).success &&
      hasOnlySpecificProperties(filter[key], ["in"])
    )
      query.andWhere(`${entityName}.${key} IN(:...in_values)`, {
        in_values: filter[key]["in"],
      });

    if (key === "counts") {
      for (const countsKey in filter.counts) {
        const countsValue = filter.counts[countsKey];

        // Single value
        if (
          SingleNumberInputSchema.safeParse(countsValue).success &&
          hasOnlySpecificProperties(countsValue, ["value"])
        ) {
          query.andWhere(
            `JSON_EXTRACT(${entityName}.counts, '$.${countsKey}') = :value`,
            { value: countsValue.value },
          );
        }

        // Minimum value
        if (
          MinNumberInputSchema.safeParse(countsValue).success &&
          hasOnlySpecificProperties(countsValue, ["min"])
        ) {
          query.andWhere(
            `JSON_EXTRACT(${entityName}.counts, '$.${countsKey}') >= :min`,
            { min: countsValue.min },
          );
        }

        // Maximum value
        if (
          MaxNumberInputSchema.safeParse(countsValue).success &&
          hasOnlySpecificProperties(countsValue, ["max"])
        ) {
          query.andWhere(
            `JSON_EXTRACT(${entityName}.counts, '$.${countsKey}') <= :max`,
            { max: countsValue.max },
          );
        }

        // Range (min + max)
        if (RangeNumberInputSchema.safeParse(countsValue).success) {
          query.andWhere(
            `JSON_EXTRACT(${entityName}.counts, '$.${countsKey}') BETWEEN :min AND :max`,
            { min: countsValue.min, max: countsValue.max },
          );
        }
      }
    }
  }
}

export function hasOnlySpecificProperties(obj, allowedKeys: string[]) {
  const objKeys = Object.keys(obj);

  return (
    objKeys.length === allowedKeys.length &&
    objKeys.every((key) => allowedKeys.includes(key))
  );
}
export const metaTransformer = (meta: IPaginationMeta): PaginationMetadata =>
  new PaginationMetadata(
    meta?.totalItems || 0,
    meta.currentPage,
    meta.itemsPerPage,
    meta?.totalPages || 0,
  );
export const metaTransformerx = (meta: IPaginationMeta, totalItems: number): PaginationMetadata => {
  const current_page = meta.currentPage ?? 1;
  const items_per_page = meta.itemsPerPage ?? 10;
  const total = totalItems;
  const total_pages = Math.ceil(totalItems / items_per_page);

  return new PaginationMetadata(
    total,
    current_page,
    items_per_page,
    total_pages
  );
}



export async function customPaginate<T extends ObjectLiteral, M>(
  query: SelectQueryBuilder<T>,
  options: {
    limit: number;
    page: number;
    metaTransformer?: (meta: any) => M;
  }
): Promise<{ items: T[]; meta: M }> {
  const { limit, page, metaTransformer } = options;

  const cloneQ = query.clone();
  const alias = cloneQ.expressionMap.mainAlias?.name;
  if (!alias) {
    throw new Error("Main alias not defined in the QueryBuilder");
  }

  const idsQ = cloneQ
    .select(`${alias}.id`)
    .distinct(true);

  const totalItems = await idsQ.getCount();

  const rows = await idsQ
    .limit(limit)
    .offset((page - 1) * limit)
    .getRawMany();

  const ids = rows.map((r) => r[`${alias}_id`]);

  if (!ids.length) {
    const meta = {
      totalItems,
      itemsPerPage: limit,
      currentPage: page,
      totalPages: Math.ceil(totalItems / limit),
    };
    return {
      items: [],
      meta: metaTransformer ? metaTransformer(meta) : (meta as M),
    };
  }

  const data = await query
    .clone()
    .where(`${alias}.id IN (:...ids)`, { ids })
    .getMany();

  const meta = {
    totalItems,
    itemsPerPage: limit,
    currentPage: page,
    totalPages: Math.ceil(totalItems / limit),
  };

  return {
    items: data,
    meta: metaTransformer ? metaTransformer(meta) : (meta as M),
  };
}





export function stringToHex(str: string) {
  let codeHex = "";
  let result = "";
  for (let i = 0; i < str.length; i++) {
    codeHex = str.charCodeAt(i).toString(16).toUpperCase();
    while (codeHex.length < 4) {
      codeHex = "0" + codeHex;
    }
    result += codeHex;
  }
  return result;
}

export function getEmpId(
  user: { userId: string } | { empId: string } | { brokerId: string },
) {
  if ("empId" in user) return user.empId;

  return "0";
}

export function getUserId(
  user: { userId: string } | { empId: string } | { brokerId: string },
) {
  if ("userId" in user) return user.userId;

  return "0";
}

export function getBrokerId(
  user: { userId: string } | { brokerId: string } | { empId: string },
) {
  if ("brokerId" in user) return user.brokerId;

  return "0";
}

export const safeJsonMultiLangParse = (
  jsonString: string,
): Record<"ar" | "en", string> => {
  try {
    const result = JSON.parse(jsonString);
    if ("ar" in result && "en" in result) return result;

    return { ar: "", en: "" };
  } catch (error) {
    return { ar: "", en: "" };
  }
};

export const safeJsonStringify = (
  json: Record<string, any> | string[],
): string => {
  try {
    const result = JSON.stringify(json);
    return result;
  } catch (error) {
    return "";
  }
};

export const awaitForTime = (time: number) => {
  return new Promise((resolve) => setTimeout(resolve, time));
};




