const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchCities() {
  const res = await fetch(`${API_BASE_URL}/public/cities`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch cities');
  const data = await res.json();
  return data.cities || [];
}

export async function fetchRestaurants(citySlug?: string, search?: string) {
  const params = new URLSearchParams();
  if (citySlug) params.append('city', citySlug);
  if (search) params.append('search', search);

  const res = await fetch(`${API_BASE_URL}/public/restaurants?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch restaurants');
  const data = await res.json();
  return data.restaurants || [];
}

export async function fetchRestaurantMenu(
  slug: string,
  filter?: 'all' | 'special' | 'diet' | 'veg' | 'non-veg',
  category?: string,
  search?: string
) {
  const params = new URLSearchParams();
  if (filter && filter !== 'all') params.append('filter', filter);
  if (category && category !== 'all') params.append('category', category);
  if (search) params.append('search', search);

  const res = await fetch(`${API_BASE_URL}/public/restaurants/${slug}?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch restaurant menu');
  const data = await res.json();
  return data.restaurant;
}

export async function placeOrder(orderPayload: any) {
  const res = await fetch(`${API_BASE_URL}/public/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || errorData.error || 'Failed to place order');
  }
  const data = await res.json();
  return data.order;
}

export async function fetchOrderStatus(orderId: string) {
  const res = await fetch(`${API_BASE_URL}/public/orders/${orderId}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch order status');
  const data = await res.json();
  return data.order;
}

// ----------------- AUTH APIS -----------------

export async function loginUser(payload: { email: string; password: string }) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to login');
  }
  return data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
  restaurantName?: string;
  cityName?: string;
  cuisineTypes?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to register');
  }
  return data;
}

export async function getMe(token: string) {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch user session');
  }
  return data.user;
}

// ----------------- OWNER DASHBOARD APIS -----------------

export async function fetchOwnerDashboard(token: string) {
  const res = await fetch(`${API_BASE_URL}/owner/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load owner dashboard');
  }
  return data;
}

export async function addMenuItem(token: string, payload: any) {
  const res = await fetch(`${API_BASE_URL}/owner/menu-items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to add food item');
  }
  return data;
}

export async function toggleMenuItemAvailability(token: string, id: string) {
  const res = await fetch(`${API_BASE_URL}/owner/menu-items/${id}/toggle`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update item availability');
  }
  return data;
}

export async function deleteMenuItem(token: string, id: string) {
  const res = await fetch(`${API_BASE_URL}/owner/menu-items/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to delete food item');
  }
  return data;
}

export async function addTable(token: string, payload: any) {
  const res = await fetch(`${API_BASE_URL}/owner/tables`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to add table');
  }
  return data;
}

export async function toggleRestaurantVisibility(
  token: string,
  isPubliclyListed: boolean,
  restaurantId?: string
) {
  const res = await fetch(`${API_BASE_URL}/owner/restaurant/visibility`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ isPubliclyListed, restaurantId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update visibility');
  }
  return data;
}

export async function updateRestaurantProfile(token: string, payload: any) {
  const res = await fetch(`${API_BASE_URL}/owner/restaurant`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update profile');
  }
  return data;
}

// ----------------- SUBSCRIPTION & ANALYTICS APIS -----------------

export async function fetchSubscriptionPlans() {
  const res = await fetch(`${API_BASE_URL}/owner/plans`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load subscription plans');
  }
  return data.plans || [];
}

export async function subscribeToPlan(
  token: string,
  restaurantId: string,
  planSlug: string,
  paymentMethod: string = 'SIMULATED'
) {
  const res = await fetch(`${API_BASE_URL}/owner/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ restaurantId, planSlug, paymentMethod }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to subscribe to plan');
  }
  return data;
}

export async function fetchSmartAnalytics(token: string, restaurantId: string) {
  const res = await fetch(`${API_BASE_URL}/owner/analytics/${restaurantId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load smart analytics');
  }
  return data;
}

// ----------------- PROFILE & KYC VERIFICATION APIS -----------------

export async function fetchOwnerProfile(token: string) {
  const res = await fetch(`${API_BASE_URL}/owner/profile`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch hotel profile');
  }
  return data;
}

export async function updateOwnerFullProfile(token: string, payload: any) {
  const res = await fetch(`${API_BASE_URL}/owner/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to update hotel profile');
  }
  return data;
}

export async function submitKycVerification(token: string, payload: {
  restaurantId?: string;
  legalEntityName: string;
  fssaiNumber: string;
  panNumber: string;
  gstNumber?: string;
  fssaiDocUrl?: string;
  panDocUrl?: string;
  gstDocUrl?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/owner/profile/kyc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to submit KYC verification');
  }
  return data;
}
