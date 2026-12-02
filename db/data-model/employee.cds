namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';
using {dma.db as allegationTables} from './allegation';
using {dma.db as attachmentTables} from './attachment';

entity EmployeeDetails : managed {
    key snapshotID    : UUID;
        caseID        : String(36);
        caseRef       : Association to one caseTables.Cases
                            on caseRef.caseID = $self.caseID;
        personID      : String(50);
        employeeID    : String(50);
        employeeName  : String(150);
        legalEntity   : String(100);
        businessUnit  : String(100);
        division      : String(100);
        department    : String(100);
        section       : String(100);
        unit          : String(100);
        positionID    : String(50);
        jobCode       : String(50);
        payGrade      : String(30);
        managerID     : String(50);
        hrbpID        : String(50);
        snapshotDate  : Timestamp not null;
        versionNumber : Integer;
}


entity EmployeeResponses : managed {
    key responseID      : String(36);
        caseID          : String(36);
        caseRef         : Association to one caseTables.Cases
                              on caseRef.caseID = $self.caseID;
        allegationID    : String(36);
        allegationRef   : Association to one allegationTables.Allegations
                              on allegationRef.allegationID = $self.allegationID;
        employeeID      : String(50);
        responseText    : LargeString;
        responseDueDate : Date;
        submittedAt     : Timestamp;
        responseStatus  : String(30);
        lateResponseInd : Boolean default false;
        attachmentID    : String(36);
        attachmentRef   : Association to one attachmentTables.Attachments
                              on attachmentRef.attachmentID = $self.attachmentID;
}
