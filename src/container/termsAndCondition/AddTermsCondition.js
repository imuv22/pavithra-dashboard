
import React, { useMemo, useRef } from 'react';
import categoryStyle from '../category/category.module.css';
import { useFormik } from 'formik';
import * as yup from "yup";
import { Button } from '@mui/material';
import { cancle, saveData } from '../../MaterialsUI';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useDispatch, useSelector } from 'react-redux';
import { addTermsCondition, getTermsCondition } from '../../redux/terms&ConditionSlice';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import ImageResize from 'quill-image-resize-module-react';
import BlotFormatter from 'quill-blot-formatter';
import axios from 'axios';
import Toastify from '../../helper/Toastify';
import api from '../../helper/Api';

let Font = Quill.import('attributors/style/font');
Font.whitelist = [
    'rubik',
    'poppins',
    'jost',
    'roboto',
    'dm-sans',
    'inter',
    'public-sans',
    'nunito-sans'
];

Quill.register('modules/imageResize', ImageResize);
Quill.register('modules/blotFormatter', BlotFormatter);
Quill.register(Font, true);

const AddTermsCondition = () => {
    const dispatch = useDispatch();
    const quillRef = useRef(null);

    const { termsConditionData } = useSelector(
        (state) => state.termscondition
    );

    console.log('termsConditionData', termsConditionData);

    React.useEffect(() => {
        dispatch(getTermsCondition());
    }, [dispatch]);

    const schema = yup.object().shape({
        termsAndCondition: yup.string().required(
            "Terms and Conditions are required"
        ),
    });

    const {
        handleSubmit,
        errors,
        values,
        touched,
        setValues,
        setFieldValue,
        resetForm
    } = useFormik({
        initialValues: {
            termsAndCondition: "",
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            dispatch(addTermsCondition(values));
        }
    });

    React.useEffect(() => {
        if (termsConditionData) {
            setValues({
                termsAndCondition: termsConditionData?.termsAndCondition,
            });
        }
    }, [termsConditionData, setValues]);

    const imageHandler = async () => {
        const input = document.createElement('input');

        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
            let file = input.files[0];

            if (!file) return;

            try {
                if (file.size > 100000000) {
                    Toastify.error(
                        "Error occured",
                        "Please upload file of less than 1 mb"
                    );
                } else {
                    const body = {
                        key: `${Date.now()}_${file.name}`,
                        fileName: file.name,
                    };

                    const { data, status } = await api.getPutSignedUrl(body);

                    if (status === 200) {
                        await axios.put(data.data?.preSigned, file, {
                            headers: {
                                "Content-Type": file.type
                            }
                        });

                        const range = quillRef.current.getEditorSelecton();
                        var res = data?.data?.url;

                        quillRef.current.getEditor().insertEmbed(
                            range.index,
                            'image',
                            res
                        );
                    }
                }
            } catch (err) {
                console.log(err);
                Toastify.error("Error occured", "File upload error");
            }
        };
    };

    const modules = useMemo(() => ({
        toolbar: {
            container: [
                [{ 'font': Font.whitelist }, { 'size': [] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'script': 'sub' }, { 'script': 'super' }],
                ['blockquote', 'code-block'],
                [{ 'header': 1 }, { 'header': 2 }],
                [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                [{ 'indent': '-1' }, { 'indent': '+1' }],
                [{ 'align': [] }],
                ['link', 'image', 'video'],
                ['clean']
            ],
            handlers: {
                image: imageHandler
            },
        },
        imageResize: {
            parchment: Quill.import('parchment'),
            modules: ['Resize', 'DisplaySize']
        },
        blotFormatter: {}
    }), []);

    const formats = [
        "font", "header", "height", "bold", "italic",
        "underline", "strike", "blockquote",
        "list", "color", "bullet", "indent",
        "link", "image", "align", "size", "formula", "width", "style"
    ];

    return (
        <div className="termsPageResponsive">
            <style>
                {`
                    .termsPageResponsive {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                        box-sizing: border-box;
                        padding: 20px;
                        margin-top: 50px;
                        overflow-x: hidden;
                    }

                    .termsPageResponsive * {
                        box-sizing: border-box;
                    }

                    .termsPageResponsive .termsContentCard {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                        margin-top: 30px;
                    }

                    .termsPageResponsive .termsVariation {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                    }

                    .termsPageResponsive .termsEditorWrapper {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                        margin-top: 20px;
                    }

                    .termsPageResponsive .termsQuill {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                    }

                    .termsPageResponsive .termsQuill .ql-toolbar.ql-snow {
                        display: flex;
                        flex-wrap: wrap;
                        align-items: center;
                        width: 100%;
                        max-width: 100%;
                        padding: 8px;
                        gap: 4px;
                    }

                    .termsPageResponsive .termsQuill .ql-toolbar .ql-formats {
                        display: inline-flex;
                        flex-wrap: wrap;
                        align-items: center;
                        margin-right: 5px;
                    }

                    .termsPageResponsive .termsQuill .ql-container.ql-snow {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                        min-height: 300px;
                        height: auto;
                        font-size: 14px;
                    }

                    .termsPageResponsive .termsQuill .ql-editor {
                        min-height: 300px;
                        overflow-wrap: anywhere;
                        word-break: break-word;
                    }

                    .termsPageResponsive .termsQuill .ql-editor img,
                    .termsPageResponsive .termsQuill .ql-editor video,
                    .termsPageResponsive .termsQuill .ql-editor iframe {
                        max-width: 100%;
                    }

                    /* Buttons - desktop */
                    .termsPageResponsive .termsButtons {
                        display: flex;
                        flex-direction: row;
                        justify-content: flex-end;
                        align-items: center;
                        gap: 12px;
                        width: 100%;
                        margin-top: 20px;
                    }

                    .termsPageResponsive .termsButtons button {
                        flex: 0 0 auto !important;
                        width: auto !important;
                        min-width: 110px !important;
                        max-width: 160px;
                        height: 42px !important;
                        min-height: 42px !important;
                        padding: 8px 20px !important;
                        font-size: 14px !important;
                        line-height: 20px !important;
                        border-radius: 8px;
                    }

                    /* Tablet */
                    @media screen and (max-width: 768px) {
                        .termsPageResponsive {
                            padding: 14px;
                            margin-top: 50px;
                        }

                        .termsPageResponsive .termsContentCard {
                            margin-top: 20px;
                            padding: 16px;
                        }

                        .termsPageResponsive .termsEditorWrapper {
                            margin-top: 15px;
                        }

                        .termsPageResponsive .termsQuill .ql-toolbar.ql-snow {
                            padding: 6px;
                            gap: 3px;
                        }

                        .termsPageResponsive .termsQuill .ql-toolbar .ql-formats {
                            margin-right: 3px;
                            margin-bottom: 4px;
                        }

                        .termsPageResponsive .termsQuill .ql-container.ql-snow,
                        .termsPageResponsive .termsQuill .ql-editor {
                            min-height: 260px;
                        }
                    }

                    /* Mobile */
                    @media screen and (max-width: 480px) {
                        .termsPageResponsive {
                            padding: 10px;
                        }

                        .termsPageResponsive .termsContentCard {
                            padding: 12px;
                            margin-top: 16px;
                        }

                        .termsPageResponsive .termsQuill .ql-toolbar.ql-snow {
                            padding: 5px;
                        }

                        .termsPageResponsive .termsQuill .ql-toolbar button {
                            width: 26px;
                            height: 26px;
                        }

                        .termsPageResponsive .termsQuill .ql-container.ql-snow,
                        .termsPageResponsive .termsQuill .ql-editor {
                            min-height: 220px;
                            font-size: 13px;
                        }

                        /* Compact side-by-side buttons */
                        .termsPageResponsive .termsButtons {
                            flex-direction: row !important;
                            justify-content: center !important;
                            align-items: center !important;
                            gap: 10px !important;
                            width: 100%;
                        }

                        .termsPageResponsive .termsButtons button {
                            flex: 1 1 0 !important;
                            width: auto !important;
                            min-width: 0 !important;
                            max-width: 160px !important;
                            height: 44px !important;
                            min-height: 44px !important;
                            padding: 8px 12px !important;
                            font-size: 13px !important;
                            line-height: 18px !important;
                        }
                    }

                    @media screen and (max-width: 360px) {
                        .termsPageResponsive .termsButtons {
                            gap: 8px !important;
                        }

                        .termsPageResponsive .termsButtons button {
                            padding: 8px 6px !important;
                            font-size: 12px !important;
                        }
                    }
                `}
            </style>

            <div className={categoryStyle.container}>
                <div>
                    <div>
                        <h2 className={categoryStyle.categoryText}>
                            Terms And Conditions
                        </h2>
                    </div>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Terms&Conditions"
                        subType="Add Terms&Conditions"
                    />
                </div>
            </div>

            <div className={`${categoryStyle.entryView} termsContentCard`}>
                <div className={`${categoryStyle.variationStyle} termsVariation`}>
                    <h6 className={categoryStyle.variationText}>
                        Terms And Conditions
                    </h6>

                    <div className="termsEditorWrapper">
                        <label className={categoryStyle.label}>
                            Terms and conditions
                        </label>

                        <div className="termsQuill">
                            <ReactQuill
                                // ref={quillRef}
                                value={values.termsAndCondition}
                                onChange={(event) => {
                                    setFieldValue('termsAndCondition', event);
                                }}
                                modules={modules}
                                formats={formats}
                                placeholder="Type terms and condition here..."
                                style={{ borderRadius: 20 }}
                            />
                        </div>

                        {errors.termsAndCondition && touched.termsAndCondition && (
                            <p style={{ color: "red", fontSize: "12px" }}>
                                {errors.termsAndCondition}
                            </p>
                        )}
                    </div>

                    <div
                        className={`${categoryStyle.buttons} termsButtons`}
                        style={{ marginTop: 20 }}
                    >
                        <Button
                            sx={{
                                ...cancle,
                                width: 'auto',
                                minWidth: 110,
                                height: 42,
                                minHeight: 42,
                                padding: '8px 20px',
                            }}
                            onClick={resetForm}
                            variant="contained"
                            disableElevation={true}
                        >
                            Cancel
                        </Button>

                        <Button
                            sx={{
                                ...saveData,
                                width: 'auto',
                                minWidth: 110,
                                height: 42,
                                minHeight: 42,
                                padding: '8px 20px',
                            }}
                            onClick={handleSubmit}
                            variant="contained"
                            disableElevation={true}
                        >
                            Save Changes
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddTermsCondition;
