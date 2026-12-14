export const parkingLotsResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['count', 'lots'],
  properties: {
    count: { type: 'integer', minimum: 0 },
    lots: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'lotId',
          'name',
          'maxCapacity',
          'availableSpots',
          'availabilityStatus',
          'location',
          'lastUpdatedAt',
        ],
        properties: {
          lotId: { type: 'string', minLength: 1 },
          name: { type: 'string', minLength: 1 },
          maxCapacity: { type: 'integer', minimum: 1 },
          availableSpots: { type: 'integer', minimum: 0 },
          availabilityStatus: {
            type: 'string',
            enum: ['AVAILABLE', 'FULL', 'READ_ERROR', 'DISABLED'],
          },
          location: {
            type: 'object',
            additionalProperties: false,
            required: ['latitude', 'longitude'],
            properties: {
              latitude: { type: 'number' },
              longitude: { type: 'number' },
            },
          },
          lastUpdatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
} as const;
