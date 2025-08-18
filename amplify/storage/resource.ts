import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'smartgift-generated-data',
  access: (allow) => ({
    'protected/*': [
      allow.authenticated.to(['read','write']),
      allow.guest.to(['read', 'write'])
    ],
  })
});