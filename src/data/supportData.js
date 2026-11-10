/**
 * Macra Admin — Support Tickets Dataset
 */
export const mockTickets = [
  {
    id: 'tkt-201',
    customerId: 'cust-101',
    customerName: 'Ananya Deshmukh',
    customerPhone: '+91 98490 12345',
    orderId: 'ord-1001',
    category: 'DELIVERY_DELAY',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignedAgent: 'Meera Sen',
    subject: 'Order delayed beyond promised 40-minute window',
    createdAt: '2026-03-09T10:20:00Z',
    messages: [
      {
        id: 'msg-1',
        sender: 'CUSTOMER',
        name: 'Ananya Deshmukh',
        text: 'Hi, the app still shows preparing even though 20 minutes have passed. Can you check?',
        createdAt: '2026-03-09T10:20:00Z',
      },
      {
        id: 'msg-2',
        sender: 'AGENT',
        name: 'Meera Sen',
        text: 'Checking with the Hitec City kitchen manager right now, Ananya. Raider has arrived at the facility.',
        createdAt: '2026-03-09T10:22:00Z',
      },
      {
        id: 'msg-3',
        sender: 'INTERNAL_NOTE',
        name: 'Meera Sen',
        text: 'Kitchen reports sudden lunch surge of 15 simultaneous orders. Production running ~6 mins behind.',
        createdAt: '2026-03-09T10:23:00Z',
      },
    ],
  },
  {
    id: 'tkt-202',
    customerId: 'cust-102',
    customerName: 'Vikramaditya Varma',
    customerPhone: '+91 99890 54321',
    orderId: 'ord-1002',
    category: 'MISSING_ITEM',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignedAgent: 'Unassigned',
    subject: 'Extra lemon tahini dressing was missing from yesterday’s salad',
    createdAt: '2026-03-09T09:10:00Z',
    messages: [
      {
        id: 'msg-4',
        sender: 'CUSTOMER',
        name: 'Vikramaditya Varma',
        text: 'I ordered the extra dressing addon for ₹40, but only the base salad arrived.',
        createdAt: '2026-03-09T09:10:00Z',
      },
    ],
  },
];

