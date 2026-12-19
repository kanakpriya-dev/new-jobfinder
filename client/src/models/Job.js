// Author: Kanak

export class JobModel {
  constructor(data) {
    this._id = data._id || data.id || String(Date.now());
    this.title = data.title || 'Untitled Role';
    this.company = data.company || 'Unknown Company';
    this.location = data.location || 'Remote';
    this.category = data.category || 'tech';
    this.type = data.type || 'Full-time';
    this.workplace = data.workplace || 'Remote';
    this.salary = data.salary || '$100k - $140k';
    this.skill = data.skill || 'General';
    this.badge = data.badge || 'NEW';
    this.badgeColor = data.badgeColor || 'bg-blue-100 text-blue-700';
    this.description = data.description || '';
    this.requirements = data.requirements || [];
    this.logoBg = data.logoBg || 'bg-blue-600';
    this.applied = data.applied || false;
    this.saved = data.saved || false;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  isRemote() {
    return this.workplace.toLowerCase().includes('remote') || this.location.toLowerCase().includes('remote');
  }
}
