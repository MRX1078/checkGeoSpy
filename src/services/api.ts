import type {
  RegisterRequest,
  LoginRequest,
  LoginResponse,
  User,
  ImageUploadRequest,
  ImageResponse,
  ImageSearchRequest,
  ImageSearchResponse,
  CoordinateSearchRequest,
  CoordinateSearchResponse,
  AddressSearchRequest,
  AddressSearchResponse,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://217.168.244.87.sslip.io';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || `HTTP error ${response.status}`);
    }

    return response.json();
  }

  async register(data: RegisterRequest): Promise<User> {
    return this.request<User>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    const formData = new URLSearchParams();
    formData.append('username', data.email);
    formData.append('password', data.password);

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Invalid credentials' }));
      throw new Error(error.detail || 'Login failed');
    }

    const result = await response.json();
    this.setToken(result.access_token);
    return result;
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>('/api/v1/auth/me', {
      method: 'GET',
    });
  }

  async uploadImages(images: ImageUploadRequest[]): Promise<ImageResponse[]> {
    return this.request<ImageResponse[]>('/api/v1/ml/images', {
      method: 'PUT',
      body: JSON.stringify(images),
    });
  }

  async searchByImage(requests: ImageSearchRequest[]): Promise<ImageSearchResponse[]> {
    return this.request<ImageSearchResponse[]>('/api/v1/ml/search_by_image', {
      method: 'POST',
      body: JSON.stringify(requests),
    });
  }

  async searchByCoordinates(requests: CoordinateSearchRequest[]): Promise<CoordinateSearchResponse[]> {
    return this.request<CoordinateSearchResponse[]>('/api/v1/ml/search_by_coordinates', {
      method: 'POST',
      body: JSON.stringify(requests),
    });
  }

  async searchByAddress(requests: AddressSearchRequest[]): Promise<AddressSearchResponse[]> {
    return this.request<AddressSearchResponse[]>('/api/v1/ml/search_by_address', {
      method: 'POST',
      body: JSON.stringify(requests),
    });
  }

  logout() {
    this.clearToken();
  }
}

export const apiService = new ApiService();
