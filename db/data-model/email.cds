namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';

entity Notifications : managed {
    key notificationID : String(36);
    caseID             : String(36);
    caseRef            : Association to one caseTables.Cases
                             on caseRef.caseID = $self.caseID;
    eventCode          : String(50) not null;
    recipientID        : String(50);
    recipientEmail     : String(255);
    recipientRole      : String(50);
    channel            : String(20);
    subject            : String(255);
    message            : LargeString;
    scheduledAt        : Timestamp;
    sentAt             : Timestamp;
    notificationStatus : String(30);
}