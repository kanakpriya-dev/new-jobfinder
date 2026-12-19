// Author: Kanak

export class UserModel {
  constructor({ id, name, email, role, avatar, bio, savedJobs = [] }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role || 'jobseeker';
    this.avatar = avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';
    this.bio = bio || '';
    this.savedJobs = savedJobs;
  }

  isEmployer() {
    return this.role === 'employer' || this.role === 'admin';
  }

  getDisplayName() {
    return this.name ? this.name : 'Guest User';
  }
}
