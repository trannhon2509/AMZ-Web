import { BaseEntity } from './BaseEntity';
import { POST_STATUS } from '../constants';

export class Post extends BaseEntity {
  constructor(data = {}) {
    super(data);
    this.title = data.title || '';
    this.content = data.content || '';
    this.excerpt = data.excerpt || '';
    this.thumbnail = data.thumbnail || '';
    this.author = data.author || '';
    this.status = data.status || POST_STATUS.DRAFT;
    this.tags = Array.isArray(data.tags) ? data.tags : [];
    this.views = Number(data.views) || 0;
  }

  static fromFirestore(doc) {
    const data = doc.data ? doc.data() : doc;
    return new Post({ id: doc.id, ...data });
  }

  get isPublished() {
    return this.status === POST_STATUS.PUBLISHED;
  }

  get isDraft() {
    return this.status === POST_STATUS.DRAFT;
  }

  validate() {
    const errors = [];
    if (!this.title) errors.push('Title is required');
    if (!this.content) errors.push('Content is required');
    return { isValid: errors.length === 0, errors };
  }
}
