namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as caseTables} from './case';
using {dma.db as outcomeTables} from './outcome';

entity Approvals : managed {
    key approvalID    : String(36);
        caseID        : String(36) not null;
        caseRef       : Association to one caseTables.Cases
                            on caseRef.caseID = $self.caseID;
        outcomeID     : String(36) not null;
        outcomeRef    : Association to one outcomeTables.Outcomes
                            on outcomeRef.outcomeID = $self.outcomeID;
        approvalLevel : Integer;
        approverRole  : String(30);
        approverID    : String(50);
        requestedAt   : Timestamp;
        decision      : String(30);
        comments      : LargeString;
        decisionAt    : Timestamp;
}
