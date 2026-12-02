namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';

entity Attachments : managed {
    key attachmentID     : String(36);
        caseID           : String(36) not null;
        caseRef          : Association to one caseTables.Cases
                               on caseRef.caseID = $self.caseID;
        fileName         : String(255) not null;
        originalFileName : String(255);
        mimeType         : String(100);
        fileExtension    : String(20);
        fileSize         : Integer64;
        documentID       : String(100);
        storageType      : String(30);
        attachmentType   : String(30);
        description      : LargeString;
        referenceType    : String(50);
        referenceID      : String(36);
        uploadedBy       : String(50);
        uploadedAt       : Timestamp;
        scanStatus       : String(30);
        activeIndicator  : Boolean default true;
}
