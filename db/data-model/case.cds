namespace dma.db;

using {managed} from '@sap/cds/common';
using {dma.db as employeeTables} from './employee';
using {dma.db as attachmentTables} from './attachment';
using {dma.db as allegationTables} from './allegation';

entity Cases : managed {
    key caseID          : String(36);
        caseNumber      : String(30) not null;
        employeeID      : String(50) not null;
        incidentDate    : Date;
        reportedDate    : Date;
        reportedBy      : String(50);
        caseOwner       : String(50);
        hrbpID          : String(50);
        erOwnerID       : String(50);
        categoryCode    : String(30);
        statusCode      : String(30);
        confidentiality : String(20);
        lockIndicator   : Boolean;
        duplicateInd    : Boolean;
        closedDate      : Date;
        closedBy        : String(50);
        attachments     : Composition of many attachmentTables.Attachments
                              on attachments.caseID = $self.caseID;
        employeeDetail  : Composition of one employeeTables.EmployeeDetails
                              on employeeDetail.caseID = $self.caseID;
        allegations     : Composition of many allegationTables.Allegations
                              on allegations.caseID = $self.caseID;
}


entity CaseTransfers : managed {
    key transferID     : String(36);
        caseID         : String(36);
        caseRef        : Association to one Cases
                             on caseRef.caseID = $self.caseID;
        previousOwner  : String(50) not null;
        newOwner       : String(50) not null;
        transferReason : LargeString not null;
        transferredBy  : String(50) not null;
        transferredAt  : Timestamp not null;
        versionNumber  : Integer;
}

entity Duplicates : managed {
    key duplicateID      : String(36);
        caseID           : String(36) not null;
        caseRef          : Association to one Cases
                               on caseRef.caseID = $self.caseID;
        duplicateCaseID  : String(36) not null;
        duplicateCaseRef : Association to one Cases
                               on duplicateCaseRef.caseID = $self.duplicateCaseID;
        matchingReason   : LargeString;
        matchingScore    : Decimal(5, 2);
        reviewStatus     : String(30);
        reviewedBy       : String(50);
        reviewedAt       : Timestamp;
        resolution       : String(30);
        resolutionReason : LargeString;
}


// entity DisciplinaryCase : cuid, managed {
//     caseID             : String(30) not null @assert.unique;
//     caseReference      : String(30) not null;
//     employee           : Association to EmployeeMaster not null;
//     department         : Association to DepartmentMaster;
//     status             : Association to CaseStatusMaster not null;
//     category           : Association to AllegationCategoryMaster not null;
//     incidentDate       : Date;
//     incidentLocation   : String(150);
//     caseDescription    : LargeString;
//     lineManagerID      : String(40);
//     hrbpID             : String(40);
//     erCaseManagerID    : String(40);
//     allegationIssuedAt : Timestamp;
//     caseClosedAt       : Timestamp;
//     reopenReason       : LargeString;
//     attachments        : Association to many Attachments
//                            on attachments.disciplinaryCase = $self;
// }

// entity EmployeeMaster {
//     key employeeID       : String(40);
//         firstName        : String(100);
//         lastName         : String(100);
//         displayName      : String(200);
//         email            : String(255);

//         department       : Association to DepartmentMaster;
//         managerID        : String(40);

//         position         : String(100);
//         companyCode      : String(40);
//         location         : String(100);
//         employmentStatus : String(30);
//         hireDate         : Date;
//         lastSyncAt       : Timestamp;
// }

// entity DepartmentMaster : managed {
//     key departmentID       : String(40);
//         departmentName     : String(150);
//         parentDepartmentID : String(40);
//         businessUnit       : String(100);
//         isActive           : Boolean default true;
//         lastSyncAt         : Timestamp;
// }

// entity CaseStatusMaster : managed {
//     key statusCode        : String(30);
//         statusDescription : String(100);
//         sequenceNumber    : Integer;
//         isActive          : Boolean default true;
//         isTerminal        : Boolean default false;
// }

// entity AllegationCategoryMaster : managed {
//     key categoryID          : String(40);
//         categoryCode        : String(40);
//         categoryName        : String(150);
//         categoryDescription : String(500);
//         isActive            : Boolean default true;
// }

// entity Attachments : cuid, managed {
//     fileName         : String(255) not null;
//     fileType         : String(100);
//     mimeType         : String(100);
//     fileSize         : Integer64;
//     fileContent      : LargeBinary;

//     disciplinaryCase : Association to DisciplinaryCase not null;
// }

// entity CaseNumberCounter {
//     key counterName : String(30);
//         lastNumber  : Integer64 not null default 0;
// }
