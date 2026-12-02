namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';
using {dma.db as notifTables} from './email';

entity LetterHistories : managed {
    key letterID        : String(36);

        caseID          : String(36);
        caseRef         : Association to one caseTables.Cases
                              on caseRef.caseID = $self.caseID;
        letterType      : String(30);
        templateID      : String(36);
        templateVersion : Integer;
        documentID      : String(100);
        generatedBy     : String(50);
        generatedAt     : Timestamp;
        issuedAt        : Timestamp;
        deliveryStatus  : String(30);
}


entity EmailLogs : managed {
    key emailLogID     : String(36);
        caseID         : String(36);
        caseRef        : Association to one caseTables.Cases
                             on caseRef.caseID = $self.caseID;
        notificationID : Association to one notifTables.Notifications;
        fromEmail      : String(255);
        toEmail        : String(255);
        ccEmail        : LargeString;
        bccEmail       : LargeString;
        subject        : String(255);
        emailBody      : LargeString;
        sentAt         : Timestamp;
        deliveryStatus : String(30);
        providerRef    : String(100);
        errorMessage   : LargeString;
        retryCount     : Integer;
}


entity ReopenHistories : managed {
    key reopenHistoryID : String(36);
        caseID          : String(36);
        caseRef         : Association to one caseTables.Cases
                              on caseRef.caseID = $self.caseID;
        reopenedBy      : String(50) not null;
        reopenedAt      : Timestamp not null;
        reopenReason    : LargeString not null;
        previousStatus  : String(30);
        newStatus       : String(30);
}

entity AuditLogs : managed {
    key auditID         : String(36);
        caseID          : String(36);
        caseRef         : Association to one caseTables.Cases
                              on caseRef.caseID = $self.caseID;
        objectName      : String(100);
        transactionType : String(30);
        previousValue   : LargeString;
        newValue        : LargeString;
        performedBy     : String(50);
        performedAt     : Timestamp;
        reason          : LargeString;
}

entity AccessLogs : managed {
    key accessLogID  : String(36);
        caseID       : String(36) not null;
        caseRef      : Association to one caseTables.Cases
                           on caseRef.caseID = $self.caseID;
        userID       : String(50) not null;
        userRole     : String(50);
        accessType   : String(30);
        accessedAt   : Timestamp not null;
        accessResult : String(30);
        sourceIP     : String(45);
}
