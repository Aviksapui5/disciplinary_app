// using {disciplinary.db as dms} from '../db/disciplinary-model';

// @path: '/employee'
// service DisciplinaryAPIService {

//     @readonly
//     entity Employees            as projection on dms.EmployeeMaster;

//     @readonly
//     entity Departments          as projection on dms.DepartmentMaster;

//     @readonly
//     entity CaseStatuses         as projection on dms.CaseStatusMaster;

//     @readonly
//     entity AllegationCategories as projection on dms.AllegationCategoryMaster;

//     entity Cases                as projection on dms.DisciplinaryCase;

//     action   CreateCase(employeeID: String(40),
//                         departmentID: String(40),
//                         categoryID: String(40),
//                         incidentDate: Date,
//                         reportedDate: Date,
//                         incidentLocation: String(150),
//                         caseDescription: LargeString) returns Cases;

//     function GetEmployee(employeeID: String(40))      returns Employees;
// }

using {dma.db as dms} from '../db/data-model/employee';
using {dma.db as alg} from '../db/data-model/allegation';
using {dma.db as app} from '../db/data-model/approval';
using {dma.db as att} from '../db/data-model/attachment';
using {dma.db as aud} from '../db/data-model/audit';
using {dma.db as cas} from '../db/data-model/case';
using {dma.db as eml} from '../db/data-model/email';

using {dma.db as out} from '../db/data-model/outcome';
using {dma.db as mst} from '../db/master-model/master-tables';

@path: '/disciplinaryapi'
service DisciplinaryAPIService {

    // Employee

    entity EmployeeDetails    as projection on dms.EmployeeDetails;


    entity EmployeeResponses  as projection on dms.EmployeeResponses;

    // Notifications & Outcomes

    entity Notifications      as projection on eml.Notifications;


    entity Outcomes           as projection on out.Outcomes;

    // Allegations & Investigations

    entity Allegations        as projection on alg.Allegations;


    entity Investigations     as projection on alg.Investigations;

    // Approvals

    entity Approvals          as projection on app.Approvals;

    // Attachments & Letters

    entity Attachments        as projection on att.Attachments;


    entity LetterHistories    as projection on aud.LetterHistories;

    // Email & Reopening history

    entity EmailLogs          as projection on aud.EmailLogs;


    entity ReopenHistories    as projection on aud.ReopenHistories;

    // Audit & Access logs

    entity AuditLogs          as projection on aud.AuditLogs;


    entity AccessLogs         as projection on aud.AccessLogs;

    // Cases

    entity Cases              as projection on cas.Cases;

    // Case transfers & duplicates

    entity CaseTransfers      as projection on cas.CaseTransfers;


    entity Duplicates         as projection on cas.Duplicates;

    // Master Data - Allegations

    entity Categories         as projection on mst.Categories;


    entity Subcategories      as projection on mst.Subcategories;


    entity Severities         as projection on mst.Severities;

    // Master Data - Disciplinary Actions

    entity Actions            as projection on mst.Actions;


    entity Statuses           as projection on mst.Statuses;

    // Master Data - Approval Configuration

    entity AuthorityMatrix    as projection on mst.AuthorityMatrix;

    // Master Data - Letter Templates

    entity LetterTemplates    as projection on mst.LetterTemplates;

    // Master Data - SLA & Escalation

    entity SLAConfigurations  as projection on mst.SLAConfigurations;


    entity Escalations        as projection on mst.Escalations;

    // Master Data - Performance

    entity PerformancePeriods as projection on mst.PerformancePeriods;

    // Master Data - Application Configuration

    entity Configurations     as projection on mst.Configurations;
}


annotate DisciplinaryAPIService.Cases with {
    caseID @Core.Computed;
};



// @path: '/disciplinary'
// service DisciplinaryService {


//     action CreateCase(
//         employeeID : String(40),
//         departmentID : String(40),
//         categoryID : String(40),
//         incidentDate : Date,
//         incidentLocation : String(150),
//         caseDescription : LargeString
//     ) returns Cases;
// }

// @path: '/user-role'
// service UserRoleService {

//     type PermissionInfo {
//         canCreateCase : Boolean;
//         canViewCase : Boolean;
//         canIssueAllegation : Boolean;
//         canSubmitResponse : Boolean;
//         canInvestigate : Boolean;
//         canApproveOutcome : Boolean;
//         canCloseCase : Boolean;
//         canReopenCase : Boolean;
//         canDeleteDuplicate : Boolean;
//         canViewReports : Boolean;
//     }

//     type UserContext {
//         userID : String(100);
//         roles : many String(40);
//         permissions : PermissionInfo;
//     }

//     function MyContext() returns UserContext;
// }
