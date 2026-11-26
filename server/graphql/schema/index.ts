import { mergeTypeDefs } from "@graphql-tools/merge"
import { commonTypeDefs } from "./types/common"

export const typeDefs = mergeTypeDefs([
  commonTypeDefs
])