import { gql } from "@apollo/client";

export const LOAD_PUBLIC_MENU_QUERY = `
  query LoadPublicMenu($input: LoadPublicMenuDto!) {
    loadPublicMenu(input: $input) {
      table {
        _id
        number
        zoneId
        capacity
        status
        zone {
          _id
          name
        }
      }
      categories {
        _id
        name
        type
        description
        photo
      }
      menuItems {
        _id
        name
        description
        photo
        price
        categoryId
        categoryType
        isAvailable
        options {
          _id
          menuItemId
          name
          extraPrice
        }
      }
    }
  }
`;

export const CREATE_PUBLIC_ORDER_MUTATION = `
  mutation CreatePublicOrder($input: CreatePublicOrderDto!) {
    createPublicOrder(input: $input) {
      isNewOrder
      addedItems {
        _id
        menuItemName
        quantity
        unitPrice
        totalPrice
        status
        note
      }
      order {
        _id
        orderNumber
        status
        source
        subTotal
        discount
        total
        items {
          _id
          menuItemId
          menuItemName
          categoryId
          itemType
          quantity
          unitPrice
          totalPrice
          status
          note
          createdAt
        }
      }
    }
  }
`;

export const LOAD_PUBLIC_TABLE_ORDER_QUERY = `
  query LoadPublicTableOrder($input: LoadPublicTableOrderDto!) {
    loadPublicTableOrder(input: $input) {
      table {
        _id
        number
        status
        zone {
          _id
          name
        }
      }
      order {
        _id
        orderNumber
        status
        source
        note
        subTotal
        discount
        total
        createdAt
        items {
          _id
          menuItemId
          menuItemName
          categoryId
          itemType
          quantity
          unitPrice
          totalPrice
          status
          note
          createdAt
        }
      }
    }
  }
`;

export const LOAD_PUBLIC_MENU = gql(LOAD_PUBLIC_MENU_QUERY);
export const CREATE_PUBLIC_ORDER = gql(CREATE_PUBLIC_ORDER_MUTATION);
export const LOAD_PUBLIC_TABLE_ORDER = gql(LOAD_PUBLIC_TABLE_ORDER_QUERY);
