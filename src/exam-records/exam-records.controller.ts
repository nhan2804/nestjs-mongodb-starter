import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExamRecordsService } from './exam-records.service';
import { UserLoggin } from 'src/auth/decorators/user';
import { Public } from 'src/auth/guards/public';
import { UpdateHealthExamDto } from './dto/update-health-exam.dto';

@Controller('exam-records')
export class ExamRecordsController {
  constructor(private readonly examRecordsService: ExamRecordsService) {}

  // 1. Static routes FIRST to prevent route collisions
  @Get('summary')
  getSummary(
    @Query('sessionId') sessionId: string,
    @Query('scheduledDate') scheduledDate?: string,
    @Query('village') village?: string,
  ) {
    return this.examRecordsService.getSummary(
      sessionId,
      scheduledDate,
      village,
    );
  }

  @Get('export-health-exam')
  async exportHealthExam(
    @Query() query: any,
    @Res() res: Response,
  ) {
    const buffer = await this.examRecordsService.exportHealthExamExcel(query);
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const fileName = `Bao_cao_kham_so_tuyen_NVQS_${dateStr}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`,
    );
    res.send(buffer);
  }

  @Post('count-export-photos')
  async countExportPhotos(@Body() body: any) {
    return this.examRecordsService.countExportPhotos(body);
  }

  @Post('export-photos-zip')
  async exportPhotosZip(
    @Body() body: any,
    @Res() res: Response,
  ) {
    return this.examRecordsService.streamPhotosZip(body, res);
  }

  @Get('photos/deleted')
  getAllDeletedPhotos(@Query('sessionId') sessionId?: string) {
    return this.examRecordsService.getDeletedPhotos(undefined, sessionId);
  }

  // --- PUBLIC CITIZEN SELF-UPLOAD ENDPOINTS ---
  @Public()
  @Get('self-upload/lookup')
  lookupCitizenSelfUpload(@Query('cccd') cccd: string) {
    return this.examRecordsService.lookupCitizenForSelfUpload(cccd);
  }

  @Public()
  @UseInterceptors(FileInterceptor('file'))
  @Post('self-upload/:recordId/photos')
  uploadCitizenDocument(
    @Param('recordId') recordId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      cccd?: string;
      category?: string;
      slotKey?: string;
      customLabel?: string;
    },
  ) {
    return this.examRecordsService.uploadCitizenDocument(recordId, file, body);
  }

  @Public()
  @Patch('self-upload/:recordId/photos/:photoId/primary')
  setPrimaryCitizenDocumentPublic(
    @Param('recordId') recordId: string,
    @Param('photoId') photoId: string,
    @Body('cccd') cccd: string,
  ) {
    return this.examRecordsService.setPrimaryCitizenDocument(
      recordId,
      photoId,
      cccd,
    );
  }

  @Public()
  @Patch('self-upload/:recordId/slot-label')
  updateCitizenSlotLabel(
    @Param('recordId') recordId: string,
    @Body() body: { cccd: string; slotKey: string; customLabel: string },
  ) {
    return this.examRecordsService.updateCitizenSlotLabel(recordId, body);
  }

  @Public()
  @Patch('self-upload/:recordId/note')
  updateCitizenSelfNote(
    @Param('recordId') recordId: string,
    @Body() body: { cccd: string; citizenNote: string },
  ) {
    return this.examRecordsService.updateCitizenSelfNote(recordId, body);
  }

  @Public()
  @Get(':id/citizen-documents/:photoId')
  async serveCitizenDocumentPhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @Res() res: Response,
  ) {
    const filePath = await this.examRecordsService.getCitizenDocumentFilePath(
      id,
      photoId,
    );
    res.sendFile(filePath, {
      etag: false,
      lastModified: false,
    });
  }

  @Public()
  @Get(':id/tattoo-photos/:photoId')
  async serveTattooPhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @Res() res: Response,
  ) {
    const filePath = await this.examRecordsService.getTattooPhotoFilePath(
      id,
      photoId,
    );
    res.sendFile(filePath, {
      etag: false,
      lastModified: false,
    });
  }

  @Get()
  findAll(@Query() query: any) {
    return this.examRecordsService.findRecords(query);
  }

  // 2. Specific sub-resource routes
  @Get(':id/photos/deleted')
  getDeletedPhotosForRecord(@Param('id') id: string) {
    return this.examRecordsService.getDeletedPhotos(id);
  }

  @Public()
  @Get(':id/photos/:photoId/trash')
  async serveTrashPhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @Res() res: Response,
  ) {
    const filePath = await this.examRecordsService.getPhotoFilePath(
      id,
      photoId,
      true,
    );
    res.sendFile(filePath, {
      etag: false,
      lastModified: false,
    });
  }

  @Public()
  @Get(':id/photos/:photoId')
  async servePhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @Res() res: Response,
  ) {
    const filePath = await this.examRecordsService.getPhotoFilePath(
      id,
      photoId,
      false,
    );
    res.sendFile(filePath, {
      etag: false,
      lastModified: false,
    });
  }

  @Patch(':id/attendance')
  updateAttendance(
    @Param('id') id: string,
    @Body() body: { arrived?: boolean; atStation?: boolean },
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.updateAttendance(id, body, user);
  }

  @Patch(':id/citizen-upload-check')
  updateCitizenUploadCheck(
    @Param('id') id: string,
    @Body('checked') checked: boolean,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.updateCitizenUploadCheck(id, checked, user);
  }

  @Patch(':id/citizen-documents/:photoId/primary')
  setPrimaryCitizenDocumentAdmin(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.setPrimaryCitizenDocument(
      id,
      photoId,
      undefined,
      user,
    );
  }

  @Patch(':id/note')
  updateNote(
    @Param('id') id: string,
    @Body('note') note: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.updateNote(id, note, user);
  }

  @Patch(':id/health-exam')
  updateHealthExam(
    @Param('id') id: string,
    @Body() dto: UpdateHealthExamDto,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.updateHealthExam(id, dto, user);
  }

  @UseInterceptors(FileInterceptor('file'))
  @Post(':id/tattoo-photos')
  uploadTattooPhoto(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { slotIndex?: number | string; label?: string },
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.uploadTattooPhoto(id, file, body, user);
  }

  @Delete(':id/tattoo-photos/:photoId')
  deleteTattooPhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.deleteTattooPhoto(id, photoId, user);
  }

  @UseInterceptors(FileInterceptor('file'))
  @Post(':id/photos')
  uploadPhoto(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.uploadPhoto(id, file, user);
  }

  @Patch(':id/photos/:photoId/primary')
  setPrimaryPhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.setPrimaryPhoto(id, photoId, user);
  }

  @Delete(':id/photos/:photoId')
  deletePhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.deletePhoto(id, photoId, user);
  }

  @Post(':id/photos/:photoId/restore')
  restorePhoto(
    @Param('id') id: string,
    @Param('photoId') photoId: string,
    @UserLoggin() user: any,
  ) {
    return this.examRecordsService.restorePhoto(id, photoId, user);
  }

  // 3. Dynamic single record detail
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examRecordsService.findRecordById(id);
  }
}
