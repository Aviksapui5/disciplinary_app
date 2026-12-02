namespace dma.db;

using {managed} from '@sap/cds/common';

/* 1. Allegation Category */
entity Categories : managed {
    key categoryCode    : String(30);
        categoryName    : String(100) not null;
        description     : LargeString;
        activeIndicator : Boolean default true;
        sortOrder       : Integer;
}


/* 2. Allegation Subcategory */
entity Subcategories : managed {
    key subcategoryCode : String(30);
        categoryCode    : String(30) not null;
        category        : Association to one Categories
                              on category.categoryCode = $self.categoryCode;
        subcategoryName : String(100) not null;
        description     : LargeString;
        activeIndicator : Boolean default true;
        sortOrder       : Integer;
}


/* 3. Severity Classification */
entity Severities : managed {
    key severityCode    : String(30);
        severityName    : String(100) not null;
        description     : LargeString;
        severityLevel   : Integer;
        activeIndicator : Boolean default true;
        sortOrder       : Integer;
}


/* 4. Approved Disciplinary Outcome Catalogue */
entity Actions : managed {
    key actionCode      : String(30);
        actionName      : String(100) not null;
        description     : LargeString;
        activeIndicator : Boolean default true;
        sortOrder       : Integer;
}


/* 5. Case Status Master */
entity Statuses : managed {
    key statusCode      : String(30);
        statusName      : String(100) not null;
        description     : LargeString;
        activeIndicator : Boolean default true;
        sortOrder       : Integer;
}


/* 6. Outcome Approval Authority Matrix */
entity AuthorityMatrix : managed {
    key authorityID     : String(36);
        actionCode      : String(30) not null;
        action          : Association to one Actions
                              on action.actionCode = $self.actionCode;
        roleCode        : String(30) not null;
        authorityType   : String(30);
        mandatoryFlag   : Boolean default false;
        notes           : LargeString;
        activeIndicator : Boolean default true;
        validFrom       : Date;
        validTo         : Date;
}


/* 7. Approved Letter Templates */
entity LetterTemplates : managed {
    key templateID      : String(36);
        templateCode    : String(30) not null;
        templateName    : String(150) not null;
        letterType      : String(30) not null;
        description     : LargeString;
        templateVersion : Integer;
        documentID      : String(100);
        activeIndicator : Boolean default true;
        validFrom       : Date;
        validTo         : Date;
}


/* 8. SLA Configuration */
entity SLAConfigurations : managed {
    key slaConfigID     : String(36);
        eventCode       : String(50) not null;
        eventName       : String(100);
        description     : LargeString;
        durationValue   : Integer;
        durationUnit    : String(20);
        workingDaysFlag : Boolean default false;
        activeIndicator : Boolean default true;
        validFrom       : Date;
        validTo         : Date;
}


/* 9. Escalation Rules */
entity Escalations : managed {
    key escalationID     : String(36);
        eventCode        : String(50) not null;
        escalationLevel  : Integer;
        triggerAfter     : Integer;
        triggerUnit      : String(20);
        recipientRole    : String(30);
        recipientID      : String(50);
        notificationType : String(30);
        activeIndicator  : Boolean default true;
}


/* 10. Performance Review Periods */
entity PerformancePeriods : managed {
    key periodID        : String(36);
        periodCode      : String(30) not null;
        periodName      : String(100) not null;
        periodType      : String(30);
        startDate       : Date not null;
        endDate         : Date not null;
        activeIndicator : Boolean default true;
}


/* 11. General Application Configuration */
entity Configurations : managed {
    key configID        : String(36);
        configKey       : String(100) not null;
        configValue     : LargeString;
        configType      : String(30);
        description     : LargeString;
        activeIndicator : Boolean default true;
}
