export interface User {
  email: string;
  full_name: string;
  id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RegisterRequest {
  email: string;
  full_name: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface ImageUploadRequest {
  image_base64: string;
  latitude: number;
  longitude: number;
  metadata?: Record<string, any>;
}

export interface ImageResponse {
  id: number;
  image_uri: string;
  local_feature_uri: string;
  global_descriptor_uri: string;
  latitude: number;
  longitude: number;
  address: string;
  metadata: Record<string, any>;
  descriptor_count: number;
  descriptor_dim: number;
  keypoint_count: number;
  global_descriptor_dim: number;
  local_feature_type: string;
  global_descriptor_type: string;
  matcher_type: string;
  created_at: string;
  updated_at: string;
}

export interface ImageSearchRequest {
  image_base64: string;
  plot_dots?: boolean;
  top_k?: number;
}

export interface CoordinateSearchRequest {
  latitude: number;
  longitude: number;
  plot_dots?: boolean;
  top_k?: number;
}

export interface AddressSearchRequest {
  address: string;
  plot_dots?: boolean;
  top_k?: number;
}

export interface ImageMatch {
  image_id: number;
  confidence?: number;
  global_similarity?: number;
  local_matches?: number;
  local_match_ratio?: number;
  local_mean_score?: number;
  geometry_inliers?: number;
  geometry_inlier_ratio?: number;
  geometry_score?: number;
  distance_meters?: number;
  image_uri: string;
  feature_uri: string;
  latitude: number;
  longitude: number;
  address: string;
  metadata: Record<string, any>;
  image_base64: string;
}

export interface ImageSearchResponse {
  query_image_base64?: string;
  matches: ImageMatch[];
}

export interface CoordinateSearchResponse {
  matches: ImageMatch[];
}

export interface AddressSearchResponse {
  matches: ImageMatch[];
}
