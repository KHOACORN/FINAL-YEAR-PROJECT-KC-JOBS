// api/userApi.ts
// Tập hợp tất cả API calls liên quan đến user

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ============ PROFILE ============

export async function getProfile() {
  const response = await fetch(`${API_BASE_URL}/user/profile`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }

  return response.json();
}

export async function updateProfile(data: any, avatarFile?: File) {
  const token = localStorage.getItem('token');
  const formData = new FormData();

  // Append all profile data fields to FormData, including empty strings
  Object.keys(data).forEach((key) => {
    // For all fields, send the value or empty string if null/undefined
    // This ensures fields are properly updated even when cleared
    const value = data[key];
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    } else {
      // Send empty string for cleared fields to ensure they're updated in DB
      formData.append(key, '');
    }
  });

  // Append avatar file if provided
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  }

  const response = await fetch(`${API_BASE_URL}/user/profile`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to update profile');
  }

  return response.json();
}

// ============ SKILLS ============

export async function getSkills() {
  const response = await fetch(`${API_BASE_URL}/user/skills`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch skills');
  }

  return response.json();
}

export async function addSkill(skillData: {
  skillId: string;
  proficiency?: number;
  yearsOfExperience?: number;
}) {
  const response = await fetch(`${API_BASE_URL}/user/skills`, {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify(skillData),
  });

  if (!response.ok) {
    throw new Error('Failed to add skill');
  }

  return response.json();
}

// Hàm mới để thêm nhiều kỹ năng cùng lúc
export async function addSkills(skillsData: {
  skillId: string;
  proficiency?: number;
  yearsOfExperience?: number;
}[]) {
  const promises = skillsData.map(skillData => 
    fetch(`${API_BASE_URL}/user/skills`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(skillData),
    })
  );

  const responses = await Promise.all(promises);
  
  for (const response of responses) {
    if (!response.ok) {
      throw new Error('Failed to add skills');
    }
  }

  return Promise.all(responses.map(res => res.json()));
}

export async function deleteSkill(skillId: string) {
  const response = await fetch(`${API_BASE_URL}/user/skills/${skillId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to delete skill');
  }

  return response.json();
}

export async function getAllSkills() {
  const response = await fetch(`${API_BASE_URL}/skills`);

  if (!response.ok) {
    throw new Error('Failed to fetch skills');
  }

  return response.json();
}

// ============ CVs ============

export async function getCVs() {
  const response = await fetch(`${API_BASE_URL}/user/cvs`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch CVs');
  }

  return response.json();
}

export async function uploadCV(file: File) {
  const token = localStorage.getItem('token');
  const formData = new FormData();
  formData.append('cv', file);

  const response = await fetch(`${API_BASE_URL}/user/cvs`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload CV');
  }

  return response.json();
}

export async function deleteCV(cvId: string) {
  const response = await fetch(`${API_BASE_URL}/user/cvs/${cvId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to delete CV');
  }

  return response.json();
}

// ============ DASHBOARD ============

export async function getDashboardStats() {
  const response = await fetch(`${API_BASE_URL}/user/dashboard/stats`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard stats');
  }

  return response.json();
}

// ============ APPLICATIONS ============

export async function getApplications() {
  const response = await fetch(`${API_BASE_URL}/user/applications`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch applications');
  }

  return response.json();
}

export async function getApplication(applicationId: string) {
  const response = await fetch(`${API_BASE_URL}/user/applications/${applicationId}`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch application');
  }

  return response.json();
}

export async function withdrawApplication(applicationId: string) {
  const response = await fetch(
    `${API_BASE_URL}/user/applications/${applicationId}/withdraw`,
    {
      method: 'POST',
      headers: getAuthHeader(),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to withdraw application');
  }

  return response.json();
}

// ============ SAVED JOBS ============

export async function getSavedJobs() {
  const response = await fetch(`${API_BASE_URL}/user/saved-jobs`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch saved jobs');
  }

  return response.json();
}

export async function saveJob(jobId: string) {
  const response = await fetch(`${API_BASE_URL}/user/saved-jobs`, {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify({ jobId }),
  });

  if (!response.ok) {
    throw new Error('Failed to save job');
  }

  return response.json();
}

export async function unsaveJob(jobId: string) {
  const response = await fetch(`${API_BASE_URL}/user/saved-jobs/${jobId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to unsave job');
  }

  return response.json();
}

// ============ RECOMMENDATIONS ============

export async function getRecommendedJobs() {
  const response = await fetch(`${API_BASE_URL}/user/recommendations`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch recommendations');
  }

  return response.json();
}
