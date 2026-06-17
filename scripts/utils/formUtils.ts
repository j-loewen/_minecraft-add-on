import { Player, RawMessage } from "@minecraft/server";
import {
    ModalFormData,
    ModalFormResponse,
    ModalFormDataDropdownOptions,
    ModalFormDataSliderOptions,
    ModalFormDataTextFieldOptions,
    ModalFormDataToggleOptions,
    FormCancelationReason
} from "@minecraft/server-ui";

//https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server-ui.CustomForm.html
export class FormUtils {}

export class ModalFormBuilderResponse {
    private readonly response: ModalFormResponse;
    private readonly idMap: ReadonlyMap<string, number>;

    public constructor(response: ModalFormResponse, idMap: ReadonlyMap<string, number>) {
        this.response = response;
        this.idMap = idMap;
    }

    public get canceled(): boolean {
        return this.response.canceled;
    }

    public get cancelationReason(): FormCancelationReason | undefined {
        return this.response.cancelationReason;
    }

    public get(id: string): boolean | number | string | undefined {
        const index = this.idMap.get(id);
        if (index === undefined || !this.response.formValues) return undefined;

        return this.response.formValues[index] ?? undefined;
    }

    public getNumber(id: string): number | undefined {
        const value = this.get(id);

        return typeof value === "number" ? value : undefined;
    }

    public getString(id: string): string | undefined {
        const value = this.get(id);

        return typeof value === "string" ? value : undefined;
    }

    public getBoolean(id: string): boolean | undefined {
        const value = this.get(id);

        return typeof value === "boolean" ? value : undefined;
    }
}

export class ModalFormBuilder {
    private readonly form: ModalFormData = new ModalFormData();
    private readonly idMap: Map<string, number> = new Map();
    private idx: number = 0;

    private _track(id?: string): void {
        if (id !== undefined) {
            this.idMap.set(id, this.idx);
        }

        this.idx++;
    }

    public title(text: RawMessage | string): this {
        this.form.title(text);

        return this;
    }

    public submitButton(text: RawMessage | string): this {
        this.form.submitButton(text);

        return this;
    }

    public label(text: RawMessage | string): this {
        this.form.label(text);
        this._track();

        return this;
    }

    public header(text: RawMessage | string): this {
        this.form.header(text);
        this._track();

        return this;
    }

    public divider(): this {
        this.form.divider();
        this._track();

        return this;
    }

    public dropdown(id: string, label: RawMessage | string, items: (RawMessage | string)[], options?: ModalFormDataDropdownOptions): this {
        this.form.dropdown(label, items, options);
        this._track(id);

        return this;
    }

    public slider(id: string, label: RawMessage | string, minimumValue: number, maximumValue: number, options?: ModalFormDataSliderOptions): this {
        this.form.slider(label, minimumValue, maximumValue, options);
        this._track(id);

        return this;
    }

    public textField(id: string, label: RawMessage | string, placeholderText: RawMessage | string, options?: ModalFormDataTextFieldOptions): this {
        this.form.textField(label, placeholderText, options);
        this._track(id);

        return this;
    }

    public toggle(id: string, label: RawMessage | string, options?: ModalFormDataToggleOptions): this {
        this.form.toggle(label, options);
        this._track(id);

        return this;
    }

    public async show(player: Player): Promise<ModalFormBuilderResponse> {
        const response = await this.form.show(player);

        return new ModalFormBuilderResponse(response, this.idMap);
    }
}
