const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const MongooseUser = require('../models/User');
const MongooseItem = require('../models/Item');
const MongooseClaim = require('../models/Claim');
const MongooseNotification = require('../models/Notification');
const { loadDatabase, saveDatabase, generateId } = require('../data/localStore');

// Helper to check if Mongoose is connected
function isMongoActive() {
  return mongoose.connection.readyState === 1;
}

// Chainable query helper for local datastore
class LocalQuery {
  constructor(data, collectionName) {
    this._data = [...data];
    this._collectionName = collectionName;
  }

  sort(sortCriteria) {
    if (!sortCriteria) return this;
    const db = loadDatabase();
    const sortField = typeof sortCriteria === 'string' 
      ? (sortCriteria.startsWith('-') ? sortCriteria.substring(1) : sortCriteria)
      : Object.keys(sortCriteria)[0];
    const isDesc = typeof sortCriteria === 'string'
      ? sortCriteria.startsWith('-')
      : sortCriteria[sortField] === -1 || sortCriteria[sortField] === 'desc';

    this._data.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'date' || sortField === 'createdAt' || sortField === 'updatedAt') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return isDesc ? 1 : -1;
      if (valA > valB) return isDesc ? -1 : 1;
      return 0;
    });
    return this;
  }

  limit(count) {
    if (typeof count === 'number' && count > 0) {
      this._data = this._data.slice(0, count);
    }
    return this;
  }

  skip(count) {
    if (typeof count === 'number' && count > 0) {
      this._data = this._data.slice(count);
    }
    return this;
  }

  populate(field, selectFields) {
    const db = loadDatabase();
    this._data = this._data.map(item => {
      const clone = { ...item };
      if (field === 'postedBy' && clone.postedBy) {
        const u = db.users.find(u => u._id.toString() === clone.postedBy.toString());
        if (u) {
          clone.postedBy = { _id: u._id, name: u.name, email: u.email, studentId: u.studentId, phone: u.phone, role: u.role };
        }
      } else if (field === 'claimant' && clone.claimant) {
        const u = db.users.find(u => u._id.toString() === clone.claimant.toString());
        if (u) {
          clone.claimant = { _id: u._id, name: u.name, email: u.email, studentId: u.studentId, phone: u.phone, role: u.role };
        }
      } else if (field === 'reviewedBy' && clone.reviewedBy) {
        const u = db.users.find(u => u._id.toString() === clone.reviewedBy.toString());
        if (u) {
          clone.reviewedBy = { _id: u._id, name: u.name, email: u.email, role: u.role };
        }
      } else if (field === 'item' && clone.item) {
        const it = db.items.find(i => i._id.toString() === clone.item.toString());
        if (it) {
          clone.item = { ...it };
        }
      } else if (field === 'relatedItem' && clone.relatedItem) {
        const it = db.items.find(i => i._id.toString() === clone.relatedItem.toString());
        if (it) {
          clone.relatedItem = { ...it };
        }
      }
      return clone;
    });
    return this;
  }

  select(fields) {
    // optional field exclusion/inclusion
    return this;
  }

  then(resolve, reject) {
    return Promise.resolve(this._data).then(resolve, reject);
  }
}

// User Model Adapter
const User = {
  find: async (query = {}) => {
    if (isMongoActive()) return MongooseUser.find(query);
    const db = loadDatabase();
    let res = db.users.filter(u => {
      if (query.email && u.email.toLowerCase() !== query.email.toLowerCase()) return false;
      if (query.role && u.role !== query.role) return false;
      return true;
    });
    return new LocalQuery(res, 'users');
  },

  findOne: async (query = {}) => {
    if (isMongoActive()) {
      return MongooseUser.findOne(query);
    }
    const db = loadDatabase();
    const user = db.users.find(u => {
      if (query.email && u.email.toLowerCase() === query.email.toLowerCase()) return true;
      if (query._id && u._id.toString() === query._id.toString()) return true;
      return false;
    });
    if (!user) return null;
    const uCopy = { ...user };
    uCopy.matchPassword = async function (entered) {
      return await bcrypt.compare(entered, user.password);
    };
    return uCopy;
  },

  findById: async (id) => {
    if (isMongoActive()) return MongooseUser.findById(id);
    const db = loadDatabase();
    const user = db.users.find(u => u._id.toString() === id.toString());
    if (!user) return null;
    const uCopy = { ...user };
    uCopy.matchPassword = async function (entered) {
      return await bcrypt.compare(entered, user.password);
    };
    return uCopy;
  },

  create: async (doc) => {
    if (isMongoActive()) return MongooseUser.create(doc);
    const db = loadDatabase();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(doc.password, salt);
    const newUser = {
      _id: generateId(),
      name: doc.name,
      email: doc.email.toLowerCase().trim(),
      password: hashedPassword,
      role: doc.role || 'student',
      studentId: doc.studentId || '',
      phone: doc.phone || '',
      department: doc.department || 'Computing and Data Science',
      avatar: doc.avatar || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.users.push(newUser);
    saveDatabase(db);
    const uCopy = { ...newUser };
    uCopy.matchPassword = async function (entered) {
      return await bcrypt.compare(entered, newUser.password);
    };
    return uCopy;
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (isMongoActive()) return MongooseUser.findByIdAndUpdate(id, update, options);
    const db = loadDatabase();
    const idx = db.users.findIndex(u => u._id.toString() === id.toString());
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...update, updatedAt: new Date().toISOString() };
    saveDatabase(db);
    return db.users[idx];
  },

  countDocuments: async (query = {}) => {
    if (isMongoActive()) return MongooseUser.countDocuments(query);
    const db = loadDatabase();
    return db.users.length;
  }
};

// Item Model Adapter
const Item = {
  findOne: (query = {}) => {
    if (isMongoActive()) return MongooseItem.findOne(query);
    const db = loadDatabase();
    const item = db.items.find(i => {
      if (query.title && i.title !== query.title) return false;
      if (query._id && i._id.toString() !== query._id.toString()) return false;
      return true;
    });
    return item || null;
  },

  find: (query = {}) => {
    if (isMongoActive()) return MongooseItem.find(query);
    const db = loadDatabase();
    let items = db.items.filter(item => {
      if (query.type && item.type !== query.type) return false;
      if (query.category && item.category !== query.category) return false;
      if (query.status && item.status !== query.status) return false;
      if (query['location.building'] && item.location.building !== query['location.building']) return false;
      if (query.postedBy && item.postedBy.toString() !== query.postedBy.toString()) return false;
      
      // Keyword search in title, description, or tags
      if (query.$text && query.$text.$search) {
        const keyword = query.$text.$search.toLowerCase();
        const inTitle = item.title.toLowerCase().includes(keyword);
        const inDesc = item.description.toLowerCase().includes(keyword);
        const inArea = (item.location.specificArea || '').toLowerCase().includes(keyword);
        const inTags = (item.tags || []).some(t => t.toLowerCase().includes(keyword));
        if (!inTitle && !inDesc && !inArea && !inTags) return false;
      }
      return true;
    });

    return new LocalQuery(items, 'items');
  },

  findById: (id) => {
    if (isMongoActive()) return MongooseItem.findById(id);
    const db = loadDatabase();
    const item = db.items.find(i => i._id.toString() === id.toString());
    if (!item) {
      return {
        populate: () => Promise.resolve(null),
        then: (resolve) => resolve(null)
      };
    }
    return new LocalQuery([item], 'items').then ? {
      populate: (field) => {
        const q = new LocalQuery([item], 'items').populate(field);
        return {
          then: (resolve, reject) => q.then(res => resolve(res[0]), reject),
          populate: (f2) => {
            const q2 = q.populate(f2);
            return {
              then: (resolve, reject) => q2.then(res => resolve(res[0]), reject)
            };
          }
        };
      },
      then: (resolve) => resolve(item)
    } : Promise.resolve(item);
  },

  create: async (doc) => {
    if (isMongoActive()) return MongooseItem.create(doc);
    const db = loadDatabase();
    const newItem = {
      _id: generateId(),
      title: doc.title,
      type: doc.type,
      category: doc.category,
      description: doc.description,
      location: {
        building: doc.location?.building || doc.building,
        specificArea: doc.location?.specificArea || doc.specificArea || ''
      },
      date: doc.date ? new Date(doc.date).toISOString() : new Date().toISOString(),
      imageUrl: doc.imageUrl || '',
      status: doc.status || 'open',
      postedBy: doc.postedBy,
      contactPhone: doc.contactPhone || '',
      contactEmail: doc.contactEmail || '',
      claimCount: 0,
      tags: doc.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.items.unshift(newItem);
    saveDatabase(db);
    return newItem;
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (isMongoActive()) return MongooseItem.findByIdAndUpdate(id, update, options);
    const db = loadDatabase();
    const idx = db.items.findIndex(i => i._id.toString() === id.toString());
    if (idx === -1) return null;
    
    // Support $inc operators
    if (update.$inc) {
      for (const key of Object.keys(update.$inc)) {
        db.items[idx][key] = (db.items[idx][key] || 0) + update.$inc[key];
      }
      delete update.$inc;
    }

    db.items[idx] = { ...db.items[idx], ...update, updatedAt: new Date().toISOString() };
    saveDatabase(db);
    return db.items[idx];
  },

  findByIdAndDelete: async (id) => {
    if (isMongoActive()) return MongooseItem.findByIdAndDelete(id);
    const db = loadDatabase();
    const idx = db.items.findIndex(i => i._id.toString() === id.toString());
    if (idx === -1) return null;
    const deleted = db.items.splice(idx, 1)[0];
    saveDatabase(db);
    return deleted;
  },

  countDocuments: async (query = {}) => {
    if (isMongoActive()) return MongooseItem.countDocuments(query);
    const db = loadDatabase();
    let filtered = db.items.filter(item => {
      if (query.type && item.type !== query.type) return false;
      if (query.category && item.category !== query.category) return false;
      if (query.status && item.status !== query.status) return false;
      return true;
    });
    return filtered.length;
  }
};

// Claim Model Adapter
const Claim = {
  findOne: async (query = {}) => {
    if (isMongoActive()) return MongooseClaim.findOne(query);
    const db = loadDatabase();
    const claim = db.claims.find(c => {
      if (query.item && c.item.toString() !== query.item.toString()) return false;
      if (query.claimant && c.claimant.toString() !== query.claimant.toString()) return false;
      if (query.status) {
        if (query.status.$in) {
          if (!query.status.$in.includes(c.status)) return false;
        } else if (c.status !== query.status) {
          return false;
        }
      }
      return true;
    });
    return claim || null;
  },

  find: (query = {}) => {
    if (isMongoActive()) return MongooseClaim.find(query);
    const db = loadDatabase();
    let claims = db.claims.filter(claim => {
      if (query.item && claim.item.toString() !== query.item.toString()) return false;
      if (query.claimant && claim.claimant.toString() !== query.claimant.toString()) return false;
      if (query.status) {
        if (query.status.$in) {
          if (!query.status.$in.includes(claim.status)) return false;
        } else if (claim.status !== query.status) {
          return false;
        }
      }
      if (query._id && query._id.$ne && claim._id.toString() === query._id.$ne.toString()) {
        return false;
      }
      return true;
    });
    return new LocalQuery(claims, 'claims');
  },

  findById: (id) => {
    if (isMongoActive()) return MongooseClaim.findById(id);
    const db = loadDatabase();
    const claim = db.claims.find(c => c._id.toString() === id.toString());
    if (!claim) {
      return {
        populate: () => ({ populate: () => Promise.resolve(null), then: (res) => res(null) }),
        then: (res) => res(null)
      };
    }
    return new LocalQuery([claim], 'claims').then ? {
      populate: (field) => {
        const q = new LocalQuery([claim], 'claims').populate(field);
        return {
          then: (resolve, reject) => q.then(res => resolve(res[0]), reject),
          populate: (f2) => {
            const q2 = q.populate(f2);
            return {
              then: (resolve, reject) => q2.then(res => resolve(res[0]), reject)
            };
          }
        };
      },
      then: (resolve) => resolve(claim)
    } : Promise.resolve(claim);
  },

  create: async (doc) => {
    if (isMongoActive()) return MongooseClaim.create(doc);
    const db = loadDatabase();
    const newClaim = {
      _id: generateId(),
      item: doc.item,
      claimant: doc.claimant,
      proofDetails: doc.proofDetails,
      contactPhone: doc.contactPhone,
      contactEmail: doc.contactEmail || '',
      status: 'pending',
      reviewNote: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.claims.unshift(newClaim);
    saveDatabase(db);
    return newClaim;
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (isMongoActive()) return MongooseClaim.findByIdAndUpdate(id, update, options);
    const db = loadDatabase();
    const idx = db.claims.findIndex(c => c._id.toString() === id.toString());
    if (idx === -1) return null;
    db.claims[idx] = { ...db.claims[idx], ...update, updatedAt: new Date().toISOString() };
    saveDatabase(db);
    return db.claims[idx];
  },

  countDocuments: async (query = {}) => {
    if (isMongoActive()) return MongooseClaim.countDocuments(query);
    const db = loadDatabase();
    let filtered = db.claims.filter(c => {
      if (query.status && c.status !== query.status) return false;
      return true;
    });
    return filtered.length;
  }
};

// Notification Model Adapter
const Notification = {
  findOne: (query = {}) => {
    if (isMongoActive()) return MongooseNotification.findOne(query);
    const db = loadDatabase();
    const notif = db.notifications.find(n => {
      if (query._id && n._id.toString() !== query._id.toString()) return false;
      if (query.recipient && n.recipient.toString() !== query.recipient.toString()) return false;
      return true;
    });
    return notif || null;
  },

  find: (query = {}) => {
    if (isMongoActive()) return MongooseNotification.find(query);
    const db = loadDatabase();
    let notifs = db.notifications.filter(n => {
      if (query.recipient && n.recipient.toString() !== query.recipient.toString()) return false;
      if (query.isRead !== undefined && n.isRead !== query.isRead) return false;
      return true;
    });
    return new LocalQuery(notifs, 'notifications');
  },

  create: async (doc) => {
    if (isMongoActive()) return MongooseNotification.create(doc);
    const db = loadDatabase();
    const newNotif = {
      _id: generateId(),
      recipient: doc.recipient,
      title: doc.title,
      message: doc.message,
      type: doc.type || 'system',
      relatedItem: doc.relatedItem || null,
      isRead: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.notifications.unshift(newNotif);
    saveDatabase(db);
    return newNotif;
  },

  updateMany: async (query, update) => {
    if (isMongoActive()) return MongooseNotification.updateMany(query, update);
    const db = loadDatabase();
    let modified = 0;
    db.notifications.forEach(n => {
      if (query.recipient && n.recipient.toString() === query.recipient.toString()) {
        if (update.isRead !== undefined) n.isRead = update.isRead;
        modified++;
      }
    });
    saveDatabase(db);
    return { modifiedCount: modified };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (isMongoActive()) return MongooseNotification.findByIdAndUpdate(id, update, options);
    const db = loadDatabase();
    const idx = db.notifications.findIndex(n => n._id.toString() === id.toString());
    if (idx === -1) return null;
    db.notifications[idx] = { ...db.notifications[idx], ...update, updatedAt: new Date().toISOString() };
    saveDatabase(db);
    return db.notifications[idx];
  },

  countDocuments: async (query = {}) => {
    if (isMongoActive()) return MongooseNotification.countDocuments(query);
    const db = loadDatabase();
    let filtered = db.notifications.filter(n => {
      if (query.recipient && n.recipient.toString() !== query.recipient.toString()) return false;
      if (query.isRead !== undefined && n.isRead !== query.isRead) return false;
      return true;
    });
    return filtered.length;
  }
};

module.exports = {
  isMongoActive,
  User,
  Item,
  Claim,
  Notification
};
