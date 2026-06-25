export type ApiClientOptions = {
  baseUrl?: string;
  token?: string;
};

export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export class ApiClient {
  private readonly baseUrl: string;
  private readonly token?: string;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? '';
    this.token = options.token;
  }

  async request<TResponse>(path: string, init: RequestInit = {}): Promise<TResponse> {
    const response = await fetch(new URL(path, this.baseUrl), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        ...init.headers,
      },
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const message = body?.message ?? `Request failed with status ${response.status}`;
      throw new ApiError(response.status, message);
    }

    if (response.status === 204) return undefined as TResponse;
    return (await response.json()) as TResponse;
  }

  private get<T>(path: string) {
    return this.request<T>(path, { method: 'GET' });
  }

  private post<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
  }

  private put<T>(path: string, body: unknown) {
    return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  private patch<T>(path: string, body: unknown) {
    return this.request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
  }

  private delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' });
  }

  auth = {
    login: (email: string, password: string) =>
      this.post<{ accessToken: string; refreshToken: string; user: User }>('/api/auth/login', { email, password }),

    register: (data: { name: string; email: string; password: string }) =>
      this.post<{ user: User }>('/api/auth/register', data),

    refreshToken: (refreshToken: string) =>
      this.post<{ accessToken: string }>('/api/auth/refresh', { refreshToken }),

    me: () => this.get<User>('/api/auth/me'),
  };

  catalog = {
    list: (params?: PaginationParams & { q?: string; format?: string; branch?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.q) qs.set('q', params.q);
      if (params?.format) qs.set('format', params.format);
      if (params?.branch) qs.set('branch', params.branch);
      return this.get<PaginatedResponse<CatalogRecord>>(`/api/catalog?${qs}`);
    },

    get: (id: string) => this.get<CatalogRecord>(`/api/catalog/${id}`),

    create: (data: CreateCatalogRecordInput) =>
      this.post<CatalogRecord>('/api/catalog', data),

    update: (id: string, data: Partial<CreateCatalogRecordInput>) =>
      this.put<CatalogRecord>(`/api/catalog/${id}`, data),

    delete: (id: string) => this.delete<void>(`/api/catalog/${id}`),
  };

  items = {
    list: (recordId: string) => this.get<ItemCopy[]>(`/api/catalog/${recordId}/items`),

    get: (id: string) => this.get<ItemCopy>(`/api/items/${id}`),

    create: (recordId: string, data: CreateItemCopyInput) =>
      this.post<ItemCopy>(`/api/catalog/${recordId}/items`, data),

    update: (id: string, data: Partial<CreateItemCopyInput>) =>
      this.put<ItemCopy>(`/api/items/${id}`, data),

    delete: (id: string) => this.delete<void>(`/api/items/${id}`),
  };

  barcode = {
    lookup: (barcode: string) => this.get<BarcodeLookupResult>(`/api/barcodes/${barcode}`),
  };

  circulation = {
    checkout: (data: { patronId: string; itemId: string }) =>
      this.post<Loan>('/api/circulation/checkout', data),

    return: (loanId: string) =>
      this.post<Loan>(`/api/circulation/return/${loanId}`),

    renew: (loanId: string) =>
      this.post<Loan>(`/api/circulation/renew/${loanId}`),

    loans: (params?: PaginationParams & { patronId?: string; status?: string; itemId?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.patronId) qs.set('patronId', params.patronId);
      if (params?.status) qs.set('status', params.status);
      if (params?.itemId) qs.set('itemId', params.itemId);
      return this.get<PaginatedResponse<Loan>>(`/api/circulation/loans?${qs}`);
    },
  };

  holds = {
    list: (params?: PaginationParams & { patronId?: string; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.patronId) qs.set('patronId', params.patronId);
      if (params?.status) qs.set('status', params.status);
      return this.get<PaginatedResponse<Hold>>(`/api/holds?${qs}`);
    },

    get: (id: string) => this.get<Hold>(`/api/holds/${id}`),

    place: (data: { patronId: string; recordId: string; branchId?: string }) =>
      this.post<Hold>('/api/holds', data),

    cancel: (id: string) => this.delete<void>(`/api/holds/${id}`),

    fulfill: (id: string) => this.post<Hold>(`/api/holds/${id}/fulfill`),
  };

  fines = {
    list: (params?: PaginationParams & { patronId?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.patronId) qs.set('patronId', params.patronId);
      return this.get<PaginatedResponse<Fine>>(`/api/fines?${qs}`);
    },

    get: (id: string) => this.get<Fine>(`/api/fines/${id}`),

    waive: (id: string) => this.post<Fine>(`/api/fines/${id}/waive`),
  };

  payments = {
    list: (params?: PaginationParams & { patronId?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.patronId) qs.set('patronId', params.patronId);
      return this.get<PaginatedResponse<Payment>>(`/api/payments?${qs}`);
    },

    create: (data: { patronId: string; fineIds: string[]; amount: number; method: string }) =>
      this.post<Payment>('/api/payments', data),
  };

  patrons = {
    list: (params?: PaginationParams & { q?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.q) qs.set('q', params.q);
      return this.get<PaginatedResponse<Patron>>(`/api/patrons?${qs}`);
    },

    get: (id: string) => this.get<Patron>(`/api/patrons/${id}`),

    update: (id: string, data: Partial<Patron>) =>
      this.put<Patron>(`/api/patrons/${id}`, data),
  };

  events = {
    list: (params?: PaginationParams & { upcoming?: boolean }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.upcoming) qs.set('upcoming', 'true');
      return this.get<PaginatedResponse<Event>>(`/api/events?${qs}`);
    },

    get: (id: string) => this.get<Event>(`/api/events/${id}`),

    create: (data: CreateEventInput) => this.post<Event>('/api/events', data),

    update: (id: string, data: Partial<CreateEventInput>) =>
      this.put<Event>(`/api/events/${id}`, data),

    delete: (id: string) => this.delete<void>(`/api/events/${id}`),

    registrations: (eventId: string) =>
      this.get<EventRegistration[]>(`/api/events/${eventId}/registrations`),
  };

  reports = {
    circulation: (params?: { from?: string; to?: string }) => {
      const qs = new URLSearchParams();
      if (params?.from) qs.set('from', params.from);
      if (params?.to) qs.set('to', params.to);
      return this.get<ReportResult>(`/api/reports/circulation?${qs}`);
    },

    inventory: () => this.get<ReportResult>('/api/reports/inventory'),

    patrons: () => this.get<ReportResult>('/api/reports/patrons'),

    fines: (params?: { from?: string; to?: string }) => {
      const qs = new URLSearchParams();
      if (params?.from) qs.set('from', params.from);
      if (params?.to) qs.set('to', params.to);
      return this.get<ReportResult>(`/api/reports/fines?${qs}`);
    },
  };

  acquisitions = {
    vendors: (params?: PaginationParams) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      return this.get<PaginatedResponse<Vendor>>('/api/acquisitions/vendors?' + qs);
    },

    createVendor: (data: { name: string; contact: string; email: string }) =>
      this.post<Vendor>('/api/acquisitions/vendors', data),

    purchaseOrders: (params?: PaginationParams) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      return this.get<PaginatedResponse<PurchaseOrder>>('/api/acquisitions/purchase-orders?' + qs);
    },

    createPurchaseOrder: (data: { vendorId: string; items: { title: string; quantity: number; unitPrice: number }[] }) =>
      this.post<PurchaseOrder>('/api/acquisitions/purchase-orders', data),
  };

  interLibraryLoans = {
    list: (params?: PaginationParams & { status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.status) qs.set('status', params.status);
      return this.get<PaginatedResponse<ILLRequest>>(`/api/inter-library-loans?${qs}`);
    },

    get: (id: string) => this.get<ILLRequest>(`/api/inter-library-loans/${id}`),

    create: (data: { patronId: string; title: string; author?: string; partnerLibrary: string }) =>
      this.post<ILLRequest>('/api/inter-library-loans', data),

    updateStatus: (id: string, status: string) =>
      this.patch<ILLRequest>(`/api/inter-library-loans/${id}/status`, { status }),
  };

  settings = {
    get: () => this.get<LibrarySettings>('/api/settings'),

    update: (data: Partial<LibrarySettings>) =>
      this.put<LibrarySettings>('/api/settings', data),

    branches: () => this.get<Branch[]>('/api/settings/branches'),

    loanPolicies: () => this.get<LoanPolicy[]>('/api/settings/loan-policies'),

    finePolicies: () => this.get<FinePolicy[]>('/api/settings/fine-policies'),
  };

  importExport = {
    list: (params?: PaginationParams & { jobType?: string; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      if (params?.jobType) qs.set('jobType', params.jobType);
      if (params?.status) qs.set('status', params.status);
      return this.get<PaginatedResponse<ImportJob>>(`/api/import-export?${qs}`);
    },

    get: (id: string) => this.get<ImportJob>(`/api/import-export/${id}`),

    importCsv: (type: string, file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return this.request<ImportJob>(`/api/import/${type}/csv`, {
        method: 'POST',
        body: formData,
        headers: {},
      });
    },

    exportCsv: (type: string) =>
      this.request<Blob>(`/api/export/${type}/csv`, { method: 'GET' }),
  };

  users = {
    list: (params?: PaginationParams) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.pageSize) qs.set('pageSize', String(params.pageSize));
      return this.get<PaginatedResponse<User>>(`/api/users?${qs}`);
    },

    get: (id: string) => this.get<User>(`/api/users/${id}`),

    roles: () => this.get<Role[]>('/api/users/roles'),
  };
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type User = {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  createdAt: string;
};

export type CatalogRecord = {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  format: string;
  publisher?: string;
  year?: number;
  description?: string;
  subjects: string[];
  copies: ItemCopy[];
};

export type ItemCopy = {
  id: string;
  recordId: string;
  barcode: string;
  branch: string;
  shelf: string;
  status: string;
  dueDate?: string;
};

export type CreateCatalogRecordInput = {
  title: string;
  author: string;
  isbn?: string;
  format: string;
  publisher?: string;
  year?: number;
  description?: string;
  subjects?: string[];
};

export type CreateItemCopyInput = {
  barcode: string;
  branch: string;
  shelf: string;
};

export type BarcodeLookupResult = {
  record: CatalogRecord;
  item: ItemCopy;
};

export type Loan = {
  id: string;
  patronId: string;
  patronName: string;
  itemId: string;
  itemTitle: string;
  checkedOutAt: string;
  dueDate: string;
  returnedAt?: string;
  status: string;
};

export type Hold = {
  id: string;
  patronId: string;
  patronName: string;
  recordId: string;
  recordTitle: string;
  branch?: string;
  position: number;
  status: string;
  createdAt: string;
};

export type Fine = {
  id: string;
  patronId: string;
  patronName: string;
  loanId?: string;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
};

export type Payment = {
  id: string;
  patronId: string;
  patronName: string;
  amount: number;
  method: string;
  fineIds: string[];
  createdAt: string;
};

export type Patron = {
  id: string;
  name: string;
  email: string;
  cardNumber: string;
  status: string;
  activeLoans: number;
  outstandingFines: number;
  createdAt: string;
};

export type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  capacity: number;
  registered: number;
};

export type CreateEventInput = Omit<Event, 'id' | 'registered'>;

export type EventRegistration = {
  id: string;
  patronId: string;
  patronName: string;
  registeredAt: string;
  status: string;
};

export type ReportResult = {
  generatedAt: string;
  data: Record<string, unknown>[];
};

export type LibrarySettings = {
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
};

export type Branch = {
  id: string;
  name: string;
  address: string;
  shelves: string[];
};

export type LoanPolicy = {
  id: string;
  name: string;
  format: string;
  loanDays: number;
  renewalsAllowed: number;
  renewalDays: number;
};

export type FinePolicy = {
  id: string;
  name: string;
  format: string;
  dailyRate: number;
  maxFine: number;
};

export type Role = {
  id: string;
  name: string;
  permissions: string[];
};

export type ImportJob = {
  id: string;
  status: string;
  totalRows: number;
  processedRows: number;
  errorRows: number;
};

export type Vendor = {
  id: string;
  name: string;
  contact: string;
  email: string;
};

export type PurchaseOrder = {
  id: string;
  vendorId: string;
  vendorName?: string;
  date: string;
  status: string;
  total: number;
  items: { title: string; quantity: number; unitPrice: number }[];
};

export type ILLRequest = {
  id: string;
  patronId?: string;
  patronName: string;
  title: string;
  author?: string;
  partnerLibrary: string;
  status: string;
  requestedDate: string;
  dueDate?: string;
};

export type DashboardStats = {
  checkoutsToday: number;
  activeHolds: number;
  outstandingFines: number;
  activePatrons: number;
};
