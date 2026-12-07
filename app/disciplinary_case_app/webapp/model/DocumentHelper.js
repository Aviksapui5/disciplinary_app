sap.ui.define([
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (MessageToast, Filter, FilterOperator) {
    "use strict";

    var MAX_FILES = 5;
    var MAX_SIZE_MB = 10;
    var MAX_SIZE = MAX_SIZE_MB * 1024 * 1024; // 10 MB

    var ALLOWED = [
        // documents
        "pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx", "txt", "rtf",
        // images
        "jpg", "jpeg", "png", "gif", "bmp",
        // emails
        "eml", "msg",
        // video
        "mp4", "mov", "avi", "wmv", "mkv", "webm",
        // audio
        "mp3", "wav", "m4a"
    ];
    var IMAGES = ["jpg", "jpeg", "png", "gif", "bmp"];

    var ICONS = {
        pdf: "sap-icon://pdf-attachment",
        doc: "sap-icon://doc-attachment",
        docx: "sap-icon://doc-attachment",
        rtf: "sap-icon://doc-attachment",
        xls: "sap-icon://excel-attachment",
        xlsx: "sap-icon://excel-attachment",
        csv: "sap-icon://excel-attachment",
        ppt: "sap-icon://ppt-attachment",
        pptx: "sap-icon://ppt-attachment",
        txt: "sap-icon://attachment-text-file",
        eml: "sap-icon://email",
        msg: "sap-icon://email",
        mp4: "sap-icon://attachment-video",
        mov: "sap-icon://attachment-video",
        avi: "sap-icon://attachment-video",
        wmv: "sap-icon://attachment-video",
        mkv: "sap-icon://attachment-video",
        webm: "sap-icon://attachment-video",
        mp3: "sap-icon://attachment-audio",
        wav: "sap-icon://attachment-audio",
        m4a: "sap-icon://attachment-audio"
    };

    // Browsers often return an empty MIME type for these, so provide a fallback
    var MIME_FALLBACK = {
        eml: "message/rfc822",
        msg: "application/vnd.ms-outlook",
        mkv: "video/x-matroska",
        csv: "text/csv",
        m4a: "audio/mp4"
    };

    function _ext(sName) {
        var i = sName.lastIndexOf(".");
        return i > -1 ? sName.slice(i + 1).toLowerCase() : "";
    }

    function _renumber(aDocs) {
        aDocs.forEach(function (d, i) { d.serial = i + 1; });
        return aDocs;
    }

    function _sizeText(iBytes) {
        if (iBytes < 1024) { return iBytes + " B"; }
        if (iBytes < 1024 * 1024) { return (iBytes / 1024).toFixed(2) + " KB"; }
        return (iBytes / (1024 * 1024)).toFixed(2) + " MB";
    }

    function _revoke(oDoc) {
        if (oDoc && oDoc.url && oDoc.url.indexOf("blob:") === 0) {
            URL.revokeObjectURL(oDoc.url);
        }
    }

    return {

        addFiles: function (oCaseModel, aFiles, sDocType) {
            var aDocs = (oCaseModel.getProperty("/documents") || []).slice();
            var aErrors = [];
            var iAdded = 0;
            var aList = Array.from(aFiles || []);

            aList.forEach(function (oFile, i) {
                var sExt = _ext(oFile.name);

                if (ALLOWED.indexOf(sExt) === -1) {
                    aErrors.push(oFile.name + ": file type not allowed");
                    return;
                }
                if (oFile.size > MAX_SIZE) {
                    aErrors.push(oFile.name + ": exceeds " + MAX_SIZE_MB + " MB");
                    return;
                }
                if (aDocs.length >= MAX_FILES) {
                    aErrors.push(oFile.name + ": maximum " + MAX_FILES + " files allowed");
                    return;
                }
                var bDuplicate = aDocs.some(function (d) {
                    return d.originalName === oFile.name && d.fileSize === oFile.size;
                });
                if (bDuplicate) {
                    aErrors.push(oFile.name + ": already added");
                    return;
                }

                var sUrl = URL.createObjectURL(oFile);
                var bImage = IMAGES.indexOf(sExt) > -1;

                aDocs.push({
                    id: "DOC-" + Date.now() + "-" + i,
                    docName: (sDocType && sDocType.trim()) || oFile.name.replace(/\.[^.]+$/, ""),
                    fileName: oFile.name,
                    originalName: oFile.name,
                    extension: sExt.toUpperCase(),
                    mimeType: oFile.type || MIME_FALLBACK[sExt] || "",
                    fileSize: oFile.size,
                    sizeText: _sizeText(oFile.size),
                    uploadedOn: new Date(),
                    url: sUrl,
                    isImage: bImage,
                    thumbnail: bImage ? sUrl : (ICONS[sExt] || "sap-icon://document"),
                    file: oFile
                });
                iAdded++;
            });
            _renumber(aDocs);

            oCaseModel.setProperty("/documents", aDocs);

            if (aErrors.length) {
                MessageToast.show(aErrors.join("\n"), { duration: 5000, width: "30rem" });
            }
            return iAdded;
        },

        removeFile: function (oCaseModel, oDoc) {
            var aDocs = (oCaseModel.getProperty("/documents") || []).filter(function (d) {
                return d.id !== oDoc.id;
            });
            _revoke(oDoc);
            _renumber(aDocs);
            oCaseModel.setProperty("/documents", aDocs);
            MessageToast.show("Removed: " + oDoc.originalName);
        },

        releaseAll: function (oCaseModel) {
            (oCaseModel.getProperty("/documents") || []).forEach(_revoke);
        },

        toAttachments: function (aDocs) {
            return Promise.all((aDocs || []).map(function (oDoc) {
                return new Promise(function (resolve, reject) {
                    var oReader = new FileReader();

                    oReader.onload = function () {
                        resolve({
                            docName: oDoc.docName,
                            fileName: oDoc.originalName,
                            fileType: oDoc.extension,
                            mimeType: oDoc.mimeType || "application/octet-stream",
                            fileSize: String(oDoc.fileSize),
                            fileContent: String(oReader.result).split(",")[1]
                        });
                    };
                    oReader.onerror = function () { reject(oReader.error); };

                    oReader.readAsDataURL(oDoc.file);
                });
            }));
        },

        filterByName: function (oTable, sQuery) {
            var oBinding = oTable.getBinding("items");
            if (oBinding) {
                oBinding.filter(sQuery
                    ? [new Filter({
                        filters: [
                            new Filter("docName", FilterOperator.Contains, sQuery),
                            new Filter("originalName", FilterOperator.Contains, sQuery)
                        ],
                        and: false
                    })]
                    : []);
            }
        },

        download: function (oDoc) {
            var oLink = document.createElement("a");
            oLink.href = oDoc.url;
            oLink.download = oDoc.originalName;
            document.body.appendChild(oLink);
            oLink.click();
            document.body.removeChild(oLink);
        }
    };
});