sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/SuggestionItem",
    "sap/m/BusyDialog",
    "disciplinary/app/disciplinarycaseapp/model/DummyData",
    "disciplinary/app/disciplinarycaseapp/model/formatter",
    "disciplinary/app/disciplinarycaseapp/model/DocumentHelper",
    "sap/ui/model/json/JSONModel"
], function (Controller, Fragment, Filter, FilterOperator, MessageBox, MessageToast,
    SuggestionItem, BusyDialog, DummyData, formatter,DocumentHelper,JSONModel) {
    "use strict";

    // all fields we need when an employee is selected
    var EMP_SELECT = "employeeID,firstName,lastName,displayName,email,position," +
        "managerID,companyCode,location,employmentStatus,hireDate,department_departmentID";

    var DOCUMENT_TYPES = [
        { key: "INCIDENT_REPORT", text: "Incident Report" },
        { key: "COMPLAINT_LETTER", text: "Complaint Letter" },
        { key: "WITNESS_STATEMENT", text: "Witness Statement" },
        { key: "EVIDENCE", text: "Evidence Document" },
        { key: "EMAIL_CORRESPONDENCE", text: "Email Correspondence" },
        { key: "CCTV_FOOTAGE", text: "CCTV Footage" },
        { key: "INVESTIGATION_REPORT", text: "Investigation Report" },
        { key: "SHOW_CAUSE_NOTICE", text: "Show Cause Notice" },
        { key: "EMPLOYEE_RESPONSE", text: "Employee Response Letter" },
        { key: "WARNING_LETTER", text: "Warning Letter" },
        { key: "MEETING_MINUTES", text: "Meeting Minutes" },
        { key: "HEARING_RECORD", text: "Disciplinary Hearing Record" },
        { key: "HR_RECOMMENDATION", text: "HR Recommendation" },
        { key: "MANAGER_RECOMMENDATION", text: "Manager Recommendation" },
        { key: "FINAL_DECISION", text: "Final Disciplinary Decision" },
        { key: "APPEAL_LETTER", text: "Appeal Letter" },
        { key: "APPEAL_DECISION", text: "Appeal Decision" },
        { key: "OTHER", text: "Other Supporting Document" }
    ];

    return Controller.extend("disciplinary.app.disciplinarycaseapp.controller.CreateEmployee", {

        formatter: formatter,

        onInit: function () {

            this._oCase = this.getOwnerComponent().getModel("case");

            var oEmployeeInput = this.byId("employeeInput");

            oEmployeeInput.bindAggregation("suggestionItems", {

                path: "/EmployeeDetails",

                parameters: {
                    $select: EMP_SELECT,
                    $expand: "department"
                },

                template: new SuggestionItem({

                    key: "{employeeID}",

                    text: "{= ${employeeID} + ' - ' + ${displayName} }",

                    description: "{= ${department/departmentName} + ' | ' + ${position} }"

                }),

                templateShareable: false
            });

            if (!this._oCase.getProperty("/documents")) {
                this._oCase.setProperty("/documents", []);
            }

            // model used only by the upload dialog
            this.getView().setModel(new JSONModel({
                documentTypes: DOCUMENT_TYPES,
                selectedType: "",
                customName: ""
            }), "docTypes");


            this._oRouter = this.getOwnerComponent().getRouter();
            // loading dialog shown while returning to the Cases screen after submit
            this._oReturningDialog = new BusyDialog({
                title: "Please Wait",
                text: "Returning to Cases screen..."
            });
            this._oRouter.getRoute("RouteDisciplinaryDisplay")
                .attachPatternMatched(this._onCasesRouteMatched, this);
        },
        

        /* ---------- Employee Filter Builder (Shared) ---------- */
        _buildEmployeeFilter: function (sValue) {

            if (!sValue || !sValue.trim()) {
                return null;
            }

            // Normalize search input
            var aTokens = sValue.trim().toLowerCase().split(/\s+/).filter(Boolean);

            // Employee ID search
            var aFilters = [
                new Filter({
                    path: "employeeID",
                    operator: FilterOperator.Contains,
                    value1: sValue.trim(),
                    caseSensitive: false
                })
            ];

            // Name search: every entered word must match
            // at least one of displayName, firstName, or lastName
            var aNameFilters = aTokens.map(function (sToken) {

                return new Filter({
                    filters: [
                        new Filter({
                            path: "displayName",
                            operator: FilterOperator.Contains,
                            value1: sToken,
                            caseSensitive: false
                        }),

                        new Filter({
                            path: "firstName",
                            operator: FilterOperator.Contains,
                            value1: sToken,
                            caseSensitive: false
                        }),

                        new Filter({
                            path: "lastName",
                            operator: FilterOperator.Contains,
                            value1: sToken,
                            caseSensitive: false
                        })
                    ],
                    and: false
                });

            });

            // All name tokens must match
            if (aNameFilters.length > 0) {

                aFilters.push(new Filter({
                    filters: aNameFilters,
                    and: true
                }));

            }

            // Employee ID OR Employee Name
            return new Filter({
                filters: aFilters,
                and: false
            });

        },

        /* ---------- Value help ---------- */
        onEmployeeValueHelp: function () {
            if (!this._pDialog) {
                this._pDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: "disciplinary.app.disciplinarycaseapp.view.fragments.EmployeeValueHelp",
                    controller: this
                }).then(function (oDialog) {
                    this.getView().addDependent(oDialog);
                    return oDialog;
                }.bind(this));
            }
            this._pDialog.then(function (oDialog) { oDialog.open(); });
        },

        /* ---------- Live suggestions ---------- */
        onEmployeeSuggest: function (oEvent) {

            var sValue = (
                oEvent.getParameter("suggestValue") ||
                oEvent.getSource().getValue() ||
                ""
            ).trim();

            var oBinding = oEvent.getSource()
                .getBinding("suggestionItems");

            if (!oBinding) {
                return;
            }

            if (sValue.length > 0) {

                var oFilter = this._buildEmployeeFilter(sValue);

                oBinding.filter([oFilter]);

            } else {

                oBinding.filter([]);
            }
        },

        onEmployeeSuggestionSelected: function (oEvent) {

            var oSelectedItem = oEvent.getParameter("selectedItem");

            if (!oSelectedItem) {
                return;
            }

            var oContext = oSelectedItem.getBindingContext();

            if (!oContext) {
                return;
            }

            var oEmp = this._setSelectedEmployee(
                oContext.getObject()
            );

            var oBinding = oEvent.getSource()
                .getBinding("suggestionItems");

            if (oBinding) {
                oBinding.filter([]);
            }

            MessageToast.show(
                "Employee selected: " +
                oEmp.employeeID + " - " +
                oEmp.displayName
            );
        },

        /* ---------- Map OData entity -> flat "case>/employee" structure ---------- */
        _setSelectedEmployee: function (oData) {
            var oEmp = {
                employeeID: oData.employeeID,
                firstName: oData.firstName,
                lastName: oData.lastName,
                displayName: oData.displayName,
                email: oData.email,
                position: oData.position,
                managerID: oData.managerID,
                companyCode: oData.companyCode,
                location: oData.location,
                employmentStatus: oData.employmentStatus,
                hireDate: oData.hireDate || null,
                departmentID: oData.department_departmentID,
                departmentName: (oData.department && oData.department.departmentName) || ""
            };

            this._oCase.setProperty("/employee", oEmp);
            this.byId("employeeInput").setValueState("None");
            return oEmp;
        },

        /* ---------- Employee Value Help Search ---------- */
        onEmployeeSearch: function (oEvent) {

            var sValue = (
                oEvent.getParameter("value") ||
                oEvent.getParameter("query") ||
                ""
            ).trim();

            var oDialog = oEvent.getSource();
            var oBinding = oDialog.getBinding("items");

            if (!oBinding) {
                return;
            }

            if (!sValue) {
                oBinding.filter([]);
                return;
            }

            var oFilter = this._buildEmployeeFilter(sValue);

            oBinding.filter(oFilter ? [oFilter] : []);

        },


        onEmployeeConfirm: function (oEvent) {
            var oItem = oEvent.getParameter("selectedItem");
            if (!oItem) { return; }

            this._setSelectedEmployee(oItem.getBindingContext().getObject());

            var oBinding = oEvent.getSource().getBinding("items");
            if (oBinding) { oBinding.filter([]); }
        },

        onEmployeeDialogCancel: function (oEvent) {
            var oBinding = oEvent.getSource().getBinding("items");
            if (oBinding) { oBinding.filter([]); }
        },

       

        onCategoryChange: function (oEvent) {
            var oItem = oEvent.getParameter("selectedItem");
            this._oCase.setProperty("/categoryName", oItem ? oItem.getText() : "");
            this.byId("categorySelect").setValueState("None");
        },

        /* ---------- Upload dialog ---------- */
        onUploadPress: function () {
            var aDocs = this._oCase.getProperty("/documents") || [];
            if (aDocs.length >= 5) {
                MessageToast.show("You can upload up to 5 files only.");
                return;
            }

            if (!this._pUploadDialog) {
                this._pUploadDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: "disciplinary.app.disciplinarycaseapp.view.fragments.UploadDocumentDialog",
                    controller: this
                }).then(function (oDialog) {
                    this.getView().addDependent(oDialog);
                    return oDialog;
                }.bind(this));
            }

            this._pUploadDialog.then(function (oDialog) {
                this._resetUploadDialog();
                oDialog.open();
            }.bind(this));
        },

        _resetUploadDialog: function () {
            this._oSelectedFile = null;

            var oDocTypes = this.getView().getModel("docTypes");
            oDocTypes.setProperty("/selectedType", "");
            oDocTypes.setProperty("/customName", "");

            var oSelect = this.byId("docTypeSelect");
            var oName = this.byId("docNameInput");
            var oUploader = this.byId("docFileUploader");

            oSelect.setValueState("None");
            oName.setValueState("None");
            oUploader.clear();
            oUploader.setValueState("None");
        },

        onDocTypeChange: function () {
            var oDocTypes = this.getView().getModel("docTypes");
            this.byId("docTypeSelect").setValueState("None");

            // typed text is only relevant for "Other"
            if (oDocTypes.getProperty("/selectedType") !== "OTHER") {
                oDocTypes.setProperty("/customName", "");
                this.byId("docNameInput").setValueState("None");
            }
        },

        onDocNameLiveChange: function (oEvent) {
            if (oEvent.getParameter("value").trim()) {
                oEvent.getSource().setValueState("None");
            }
        },

        onUploadFileChange: function (oEvent) {
            var aFiles = oEvent.getParameter("files");
            this._oSelectedFile = aFiles && aFiles[0] ? aFiles[0] : null;

            if (this._oSelectedFile) {
                this.byId("docFileUploader").setValueState("None");
            }
        },

        onUploadAdd: function () {
            var oDocTypes = this.getView().getModel("docTypes");
            var oSelect = this.byId("docTypeSelect");
            var oNameInput = this.byId("docNameInput");
            var oUploader = this.byId("docFileUploader");

            var sType = oDocTypes.getProperty("/selectedType");
            var bOther = sType === "OTHER";
            var sCustom = (oDocTypes.getProperty("/customName") || "").trim();
            var bValid = true;

            // 1) document type is required
            if (!sType) {
                oSelect.setValueState("Error");
                oSelect.setValueStateText("Please select a document type");
                bValid = false;
            }

            // 2) when "Other" is selected, the name must be typed
            if (bOther && !sCustom) {
                oNameInput.setValueState("Error");
                oNameInput.setValueStateText("Document name is required");
                bValid = false;
            }

            // 3) file is required
            if (!this._oSelectedFile) {
                oUploader.setValueState("Error");
                oUploader.setValueStateText("Please choose a document");
                bValid = false;
            }
            if (!bValid) { return; }

            // name = typed name for "Other", otherwise the text of the selected type
            var sName = sCustom;
            if (!bOther) {
                var oType = DOCUMENT_TYPES.find(function (t) { return t.key === sType; });
                sName = oType ? oType.text : sType;
            }

            var iAdded = DocumentHelper.addFiles(this._oCase, [this._oSelectedFile], sName);

            // helper already showed the error toast (type / size / limit / duplicate)
            if (iAdded > 0) {
                this.byId("uploadDialog").close();
                MessageToast.show("Document added");
            }
        },        



        onUploadCancel: function () {
            this.byId("uploadDialog").close();
        },

        onUploadDialogAfterClose: function () {
            this._oSelectedFile = null;
        },

        onTypeMissmatch: function (oEvent) {
            MessageToast.show("File type not allowed: " + oEvent.getParameter("fileType"));
        },

        onFileSizeExceed: function () {
            MessageToast.show("File size must be 10 MB or less");
        },




        /* ---------- Table actions (all delegated to DocumentHelper) ---------- */
        onDocumentRemove: function (oEvent) {
            var oDoc = oEvent.getSource().getBindingContext("case").getObject();
            DocumentHelper.removeFile(this._oCase, oDoc);
        },

        onDocumentSearch: function (oEvent) {
            var sQuery = (oEvent.getParameter("newValue") || oEvent.getParameter("query") || "").trim();
            DocumentHelper.filterByName(this.byId("documentsTable"), sQuery);
        },

        onDocumentDownload: function (oEvent) {
            DocumentHelper.download(oEvent.getSource().getBindingContext("case").getObject());
        },



        _validate: function () {
            var oData = this._oCase.getData();
            var bValid = true;

            var fnCheck = function (sId, bOk, sText) {
                var oCtrl = this.byId(sId);
                oCtrl.setValueState(bOk ? "None" : "Error");
                if (!bOk) { oCtrl.setValueStateText(sText); bValid = false; }
            }.bind(this);

            fnCheck("employeeInput", !!oData.employee.employeeID, "Please select an employee");
            fnCheck("categorySelect", !!oData.categoryID, "Please select a category");
            fnCheck("incidentDate", !!oData.incidentDate, "Incident date is required");
            fnCheck("reportedDate", !!oData.reportedDate, "Reported date is required");
            fnCheck("caseDescription", !!(oData.caseDescription || "").trim(), "Description is required");

            if (oData.incidentDate && oData.reportedDate && oData.reportedDate < oData.incidentDate) {
                fnCheck("reportedDate", false, "Reported date cannot be before incident date");
            }

            if (!bValid) { MessageToast.show("Please correct the highlighted fields."); }
            return bValid;
        },

               /* Remove employee: keep the labels, clear the values */
        onClearEmployee: function () {
            this._oCase.setProperty("/employee", this.getOwnerComponent().getEmptyCase().employee);
        },

        /* ---------- Submit (moved here from the old PreviewCase controller) ---------- */
        onSubmit: function () {
            if (this._bSubmitting) { return; }
            if (!this._validate()) { return; }

            MessageBox.confirm("Submit this disciplinary case?", {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        this._submitCase();
                    }
                }.bind(this)
            });
        },

        _submitCase: function () {
            var oData = this._oCase.getData();
            var oModel = this.getOwnerComponent().getModel();   // default OData V4 model
            var oSubmitBtn = this.byId("submitButton");
            var oView = this.getView();

            // use the typed reference, or generate one if empty (max 30 chars)
            var sRef = (oData.caseReference || "").trim();
            if (!sRef) {
                sRef = "DMA-" + new Date().getFullYear() + "-" + Date.now().toString().slice(-6);
                this._oCase.setProperty("/caseReference", sRef);
            }

            var fnReset = function () {
                this._bSubmitting = false;
                oView.setBusy(false);
                oSubmitBtn.setEnabled(true);
            }.bind(this);

            this._bSubmitting = true;
            oView.setBusy(true);
            oSubmitBtn.setEnabled(false);

            // step 1: read all selected files and convert them to base64
            DocumentHelper.toAttachments(oData.documents)
                .then(function (aAttachments) {
                    this._createCase(oModel, oData, sRef, aAttachments, fnReset);
                }.bind(this))
                .catch(function () {
                    fnReset();
                    MessageBox.error("The selected documents could not be read. Please select them again.");
                });
        },

        // step 2: POST the case together with its attachments array
        _createCase: function (oModel, oData, sRef, aAttachments, fnReset) {

            var oPayload = {
                caseReference: sRef,
                employee_employeeID: oData.employee.employeeID,
                department_departmentID: oData.employee.departmentID || null,
                category_categoryID: oData.categoryID,
                status_statusCode: "OPENED",
                incidentDate: oData.incidentDate || null,
                incidentLocation: oData.incidentLocation || null,
                caseDescription: oData.caseDescription || null,
                lineManagerID: oData.employee.managerID || null
            };

            if (aAttachments.length) {
                oPayload.attachments = aAttachments;
            }

            var oListBinding = oModel.bindList("/Cases");
            var oContext;

            var fnCreateCompleted = function (oEvent) {
                oListBinding.detachCreateCompleted(fnCreateCompleted);
                fnReset();

                if (oEvent.getParameter("success")) {
                    var oCreated = oContext.getObject() || {};
                    var sCaseID = oCreated.caseID || null;
                    var sDocText = aAttachments.length
                        ? "\nDocuments uploaded: " + aAttachments.length
                        : "";

                    MessageBox.success(
                        "Case submitted successfully.\nCase Id: " + sCaseID + sDocText,
                        {
                            title: "Success",
                            actions: [MessageBox.Action.OK],
                            onClose: function (sAction) {
                                if (sAction === MessageBox.Action.OK) {
                                    this._oReturningDialog.open();
                                    DocumentHelper.releaseAll(this._oCase);
                                    this.getOwnerComponent().resetCase();
                                    this._oRouter.navTo("RouteDisciplinaryDisplay", {}, true);
                                }
                            }.bind(this)
                        }
                    );
                } else {
                    oContext.delete().catch(function () { /* ignore */ });
                    MessageBox.error("Failed to create case. No data was saved, please try again.");
                }
            }.bind(this);

            oListBinding.attachCreateCompleted(fnCreateCompleted);

            try {
                oContext = oListBinding.create(oPayload);
                oContext.created().catch(function () { /* ignore */ });
            } catch (e) {
                oListBinding.detachCreateCompleted(fnCreateCompleted);
                fnReset();
                MessageBox.error("Failed to create case.");
            }
        },

        _onCasesRouteMatched: function () {
            if (this._oReturningDialog) {
                this._oReturningDialog.close();
            }
        },

        onExit: function () {
            if (this._oReturningDialog) {
                this._oReturningDialog.close();
                this._oReturningDialog.destroy();
                this._oReturningDialog = null;
            }
        },

         /* ---------- Cancel ---------- */
        onCancel: function () {
            MessageBox.confirm("Discard this case? Entered data will be lost.", {
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        DocumentHelper.releaseAll(this._oCase);          // <-- added
                        this.getOwnerComponent().resetCase();
                        this.getOwnerComponent().getRouter().navTo("RouteDisciplinaryDisplay", {}, true);
                    }
                }.bind(this)
            });
        }


 

       
    });
});