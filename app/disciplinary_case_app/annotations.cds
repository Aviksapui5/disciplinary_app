using DisciplinaryAPIService as service from '../../srv/disciplinary-service';

// Labels + Value Helps for the filter fields
annotate service.Cases with {

    // ---- Employee name ----
    employeeID @(
        Common.Label                    : '{i18n>employeeName}',
        Common.TextArrangement          : #TextFirst,
        Common.ValueList                : {
            $Type          : 'Common.ValueListType',
            CollectionPath : 'EmployeeDetails',
            SearchSupported : true,
            Parameters     : [
                {
                    $Type             : 'Common.ValueListParameterInOut',
                    LocalDataProperty : employeeID,
                    ValueListProperty : 'employeeID'
                },
                {
                    $Type             : 'Common.ValueListParameterDisplayOnly',
                    ValueListProperty : 'employeeName'
                }
            ]
        }
    );
    // ---- Case Status ----
    statusCode @(
        Common.Label                   : '{i18n>caseStatus}',
        Common.TextArrangement         : #TextFirst,
        Common.ValueListWithFixedValues: true,   // small list -> dropdown
        Common.ValueList               : {
            $Type           : 'Common.ValueListType',
            CollectionPath  : 'Statuses',
            SearchSupported : true,
            Parameters      : [
                {
                    $Type             : 'Common.ValueListParameterInOut',
                    LocalDataProperty : statusCode,
                    ValueListProperty : 'statusCode'
                },
                {
                    $Type             : 'Common.ValueListParameterDisplayOnly',
                    ValueListProperty : 'statusName'
                }
            ]
        }
    );
    // ---- Allegation Category ----
    categoryCode @(
        Common.Label                   : '{i18n>allegationCategory}',
        Common.Text                     : category.categoryName,
        Common.TextArrangement         : #TextFirst,
        Common.ValueListWithFixedValues: true,
        Common.ValueList               : {
            $Type           : 'Common.ValueListType',
            CollectionPath  : 'Categories',
            SearchSupported : true,
            Parameters      : [
                {
                    $Type             : 'Common.ValueListParameterInOut',
                    LocalDataProperty : categoryCode,
                    ValueListProperty : 'categoryCode'
                },
                {
                    $Type             : 'Common.ValueListParameterDisplayOnly',
                    ValueListProperty : 'categoryName'
                }
            ]
        }
    );
};

// ======================================================
// 1. Value help entities: these labels become the dialog column headers
// ======================================================
annotate service.EmployeeDetails with {
    employeeID   @Common.Label: '{i18n>vhEmployeeID}';
    employeeName @Common.Label: '{i18n>vhEmployeeName}';
};

// annotate service.Statuses with {
//     statusCode @Common.Label: '{i18n>statusCode}';
//     statusName @Common.Label: '{i18n>statusName}';
// };

// annotate service.Categories with {
//     categoryCode @Common.Label: '{i18n>categoryCode}';
//     categoryName @Common.Label: '{i18n>categoryName}';
// };


// // Smart Filter and Table Annotations
annotate service.Cases with @(
    UI.SelectionFields: [
        employeeID,
        statusCode,
        categoryCode
    ],
    

    UI.LineItem: [
        {
            $Type: 'UI.DataField',
            Value: employeeDetail.employeeName,
            Label: '{i18n>employeeName}',
            ![@HTML5.CssDefaults]: { $Type: 'HTML5.CssDefaultsType', width: '10rem' }
        },
        {
            $Type: 'UI.DataField',
            Value: categoryCode,
            Label: '{i18n>allegationCategory}'
        },
        {
            $Type: 'UI.DataField',
            Value: incidentDate,
            Label: '{i18n>incidentDate}'
        },
        
        {
            $Type: 'UI.DataField',
            Value: createdAt,
            Label: '{i18n>createdon}'
        },
    ]
);
