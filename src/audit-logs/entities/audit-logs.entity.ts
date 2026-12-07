import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

export enum AuditAction {
  CITIZEN_IMPORT = 'citizen.import',
  ATTENDANCE_CHECK_IN = 'attendance.check_in',
  ATTENDANCE_UNDO = 'attendance.undo',
  ATTENDANCE_AT_STATION = 'attendance.at_station',
  ATTENDANCE_AT_STATION_UNDO = 'attendance.at_station_undo',
  RECORD_NOTE_UPDATE = 'record.note_update',
  RECORD_SCHEDULE_UPDATE = 'record.schedule_update',
  PHOTO_UPLOAD = 'photo.upload',
  PHOTO_DELETE = 'photo.delete',
  PHOTO_RESTORE = 'photo.restore',
  PHOTO_SET_PRIMARY = 'photo.set_primary',
  HEALTH_EXAM_UPDATE = 'health_exam.update',
  CITIZEN_DOC_UPLOAD = 'citizen_doc.upload',
  CITIZEN_DOC_SET_PRIMARY = 'citizen_doc.set_primary',
  CITIZEN_NOTE_UPDATE = 'citizen_doc.note_update',
  CITIZEN_UPLOAD_CHECK = 'citizen_doc.check',
  TATTOO_PHOTO_UPLOAD = 'tattoo_photo.upload',
  TATTOO_PHOTO_DELETE = 'tattoo_photo.delete',
}

@Schema({
  collection: 'audit_logs',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class AuditLog {
  @Prop({ required: true, index: true })
  action: string;

  @Prop({ required: true, index: true })
  entityType: string;

  @Prop({ required: true, index: true })
  entityId: string;

  @Prop({ index: true })
  actorId?: string;

  @Prop()
  actorName?: string;

  @Prop({ type: SchemaTypes.Mixed })
  before?: any;

  @Prop({ type: SchemaTypes.Mixed })
  after?: any;

  @Prop({ type: SchemaTypes.Mixed })
  metadata?: any;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });
