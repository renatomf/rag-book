import { gql } from "@apollo/client";

export const commonTypeDefs = gql`

  scalar DateTime
  scalar Upload

  type Query {
    _empty: String
  }

  type Mutation {
    _empty: String
  }
    
`