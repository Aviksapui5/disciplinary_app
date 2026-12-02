namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';

entity Allegations : managed {
    key allegationID     : String(36);
        caseID           : String(36);
        caseRef          : Association to caseTables.Cases
                               on caseRef.caseID = $self.caseID;
        categoryCode     : String(30);
        subcategoryCode  : String(30);
        description      : LargeString;
        incidentLocation : String(255);
        policyReference  : String(255);
        issuedBy         : String(50);
        issuedAt         : Timestamp;
        responseDueDate  : Date;
        lockIndicator    : Boolean default false;
}


entity Investigations : managed {
    key investigationID      : String(36);
        caseID               : String(36);
        caseRef              : Association to one caseTables.Cases
                                   on caseRef.caseID = $self.caseID;
        investigatorID       : String(50);
        assignedDate         : Date;
        interviewDate        : Date;
        startDate            : Date;
        targetDate           : Date;
        completionDate       : Date;
        investigationSummary : LargeString;
        findings             : LargeString;
        recommendation       : LargeString;
        statusCode           : String(30);
}
