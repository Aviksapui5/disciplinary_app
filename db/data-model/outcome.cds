namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';

entity Outcomes : managed {
    key outcomeID        : String(36);
        caseID           : String(36);
        caseRef          : Association to one caseTables.Cases
                               on caseRef.caseID = $self.caseID;
        findingCode      : String(30);
        proposedAction   : String(30);
        finalAction      : String(30);
        decisionReason   : LargeString;
        effectiveDate    : Date;
        expiryDate       : Date;
        approvalRequired : Boolean default false;
        approvalStatus   : String(30);
        approvedBy       : String(50);
        approvedAt       : Timestamp;
        issuedAt         : Timestamp;
        activeIndicator  : Boolean default true;
}
